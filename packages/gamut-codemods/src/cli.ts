/* eslint-disable no-console -- it's a CLI; stdout is the interface. */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import jscodeshift from 'jscodeshift';

import { gamutUsage, videoUsage } from './lib/gamut-imports';
import { dirtyTreeReason } from './lib/git';
import { walk } from './lib/leftovers';
import { activeSourceMigrations, runSourceMigrations } from './lib/run-source';
import { needsTarget, parseTarget, withTarget } from './lib/target';
import type { FileMigration, Preset } from './lib/types';
import { appendWarning, readWarnings } from './lib/warning-store';
import { groupWarnings, type Located } from './lib/warnings';
import { getPreset, presets } from './presets';

/* No published types for the Runner; it's jscodeshift's programmatic API. */
// eslint-disable-next-line @typescript-eslint/no-var-requires
const Runner = require('jscodeshift/src/Runner') as {
  run(
    transformFile: string,
    paths: string[],
    options: Record<string, unknown>
  ): Promise<{ error: number }>;
};

const USAGE = `Usage: gamut-codemods <preset> <path...> [options]
       gamut-codemods list

Options:
  --dry         Don't write anything; show what would change
  --force       Run even if the target has uncommitted changes
  --only=a,b    Run only these migrations
  --target=v    Version to pin new @skillsoft packages to: a range, or commit:<sha>
                for a pkg.pr.new preview. Required for a real run that adds them
  --no-report   Skip the leftovers report`;

interface Options {
  preset?: string;
  paths: string[];
  dry: boolean;
  force: boolean;
  only?: string;
  target?: string;
  /* Filled in by the CLI from each migration's skipReason, not a flag. */
  skip?: string;
  report: boolean;
}

export const parseArgs = (argv: string[]): Options | 'help' | 'list' => {
  const [command, ...rest] = argv;
  if (!command || command === '-h' || command === '--help') return 'help';
  if (command === 'list') return 'list';

  const opts: Options = {
    preset: command,
    paths: [],
    dry: false,
    force: false,
    report: true,
  };
  for (const arg of rest) {
    if (arg === '--dry') opts.dry = true;
    else if (arg === '--force') opts.force = true;
    else if (arg === '--no-report') opts.report = false;
    else if (arg.startsWith('--only=')) opts.only = arg.slice('--only='.length);
    else if (arg.startsWith('--target=')) {
      opts.target = parseTarget(arg.slice('--target='.length));
    } else if (arg.startsWith('--')) throw new Error(`unknown option ${arg}`);
    else opts.paths.push(path.resolve(arg));
  }
  return opts;
};

const heading = (text: string) => console.log(`\n— ${text} —`);

const runFileMigrations = (
  preset: Preset<any>,
  opts: Options,
  note: (key: string) => void,
  warningsDir: string
) => {
  const only = opts.only ? new Set(opts.only.split(',')) : null;
  const skip = new Set(opts.skip ? opts.skip.split(',') : []);
  const active = preset.migrations.filter(
    (m): m is FileMigration<any> =>
      m.kind === 'file' && (!only || only.has(m.name)) && !skip.has(m.name)
  );
  let changed = 0;
  const updated: string[] = [];
  const manifest = withTarget(preset.manifest, opts.target);
  const usesGamut = gamutUsage(opts.paths);
  const usesVideo = videoUsage(opts.paths);
  const j = jscodeshift.withParser('tsx');
  const sourceMigrations = activeSourceMigrations(
    preset.migrations,
    opts.only,
    opts.skip
  );

  for (const root of opts.paths) {
    const files = fs.statSync(root).isDirectory() ? walk(root) : [root];
    for (const file of files) {
      for (const migration of active) {
        if (!migration.appliesTo(file)) continue;
        const source = fs.readFileSync(file, 'utf8');
        const warn = (msg: string, line?: number) =>
          appendWarning(warningsDir, {
            file,
            migration: migration.name,
            line,
            message: msg,
          });
        const transformSource = (code: string) =>
          preset.mentions(code)
            ? runSourceMigrations({
                j,
                source: code,
                migrations: sourceMigrations,
                manifest: preset.manifest,
                warnFor: (name) => (node, message) =>
                  appendWarning(warningsDir, {
                    file,
                    migration: name,
                    line: node?.loc?.start.line,
                    message,
                  }),
                note,
              })
            : code;
        const next = migration.run({
          source,
          manifest,
          warn,
          note,
          usesGamut: () => usesGamut(file),
          usesVideo: () => usesVideo(file),
          transformSource,
        });
        if (next === null) continue;
        changed += 1;
        updated.push(`${opts.dry ? 'would update' : 'updated'} ${file}`);
        if (!opts.dry) fs.writeFileSync(file, next);
      }
    }
  }
  return { changed, updated };
};

/* Prints the warnings each worker recorded, grouped by file and sorted by line. */
const printWarnings = (dir: string, roles: ReadonlySet<string>) => {
  const warnings: Located[] = readWarnings(dir);
  const groups = groupWarnings(warnings, roles);
  heading(`warnings (${warnings.length}, ${groups.length} kinds)`);
  // Warning lines are from the file before this run's edits; leftover lines are from the file after.
  if (warnings.length > 0)
    console.log("(line numbers are from before this run's edits)");
  for (const group of groups) {
    const places = group.count === 1 ? 'place' : 'places';
    console.log(
      `[${group.migration}] ${group.template} (${group.count} ${places})`
    );
    for (const { file, places: here } of group.files) {
      /* `path:line` stays one token, so editors and terminals link it. */
      const place = ({ line, names }: { line?: number; names: string }) =>
        `${line ? `:${line}` : ''}${names ? ` ${names}` : ''}`;
      // One place fits on the file's line; several go on an indented line below it.
      console.log(
        here.length === 1
          ? `  ${file}${place(here[0])}`
          : `  ${file}\n    ${here.map((p) => place(p).trim()).join(', ')}`
      );
    }
  }
};

/*
  The files the source runner gets, from the same walk as the leftovers
  report: it leaves out build output and caches (minified bundles that won't
  parse) and generated files, but only below each root. jscodeshift's
  ignorePattern matches the absolute path, so a `tmp` pattern skips a whole
  project checked out under /tmp.
*/
const sourceFiles = (roots: string[]) =>
  roots.flatMap((root) =>
    fs.existsSync(root) && fs.statSync(root).isDirectory()
      ? [...walk(root)]
      : [root]
  );

const printChecklist = (preset: Preset<any>, notes: Set<string>) => {
  heading('next steps');
  const items = [
    ...Object.entries(preset.conditionalChecklist)
      .filter(([key]) => notes.has(key))
      .map(([, text]) => text),
    ...preset.checklist,
  ];
  items.forEach((item, i) => console.log(`${i + 1}. ${item}`));
};

export const main = async (argv: string[]) => {
  const opts = parseArgs(argv);

  if (opts === 'help') {
    console.log(USAGE);
    return 0;
  }
  if (opts === 'list') {
    for (const preset of Object.values(presets)) {
      console.log(`${preset.name}  ${preset.description}`);
      for (const m of preset.migrations) {
        console.log(`  ${m.name.padEnd(18)} ${m.description}`);
      }
    }
    return 0;
  }

  const preset = getPreset(opts.preset!);
  if (opts.paths.length === 0) {
    console.log(USAGE);
    return 1;
  }

  if (!opts.dry && !opts.force) {
    const reasons = opts.paths.map(dirtyTreeReason).filter(Boolean);
    if (reasons.length > 0) {
      reasons.forEach((reason) => console.error(reason));
      console.error(
        'Re-run with --force to write anyway, or --dry to preview.'
      );
      return 1;
    }
  }

  /* Only a preset that adds packages to package.json needs a target. */
  const addsPackages = preset.migrations.some((m) => m.name === 'package-json');
  if (
    addsPackages &&
    !opts.target &&
    needsTarget(opts.paths, preset.manifest)
  ) {
    const message =
      'This run adds @skillsoft packages to package.json, and no --target was given. Ask the user which version to migrate to, then re-run with --target=<range> or --target=commit:<sha>.';
    if (!opts.dry) {
      console.error(message);
      return 1;
    }
    console.log(
      `[package-json] ${message} Dry run: new packages are shown at the manifest default.`
    );
  }

  const notes = new Set<string>();
  const skipLines: string[] = [];
  const skipped = preset.migrations.flatMap((m) => {
    const reason = m.skipReason?.(opts.paths, preset.manifest);
    if (!reason) return [];
    skipLines.push(`[${m.name}] skipped: ${reason}`);
    notes.add(`skipped:${m.name}`);
    return [m.name];
  });
  opts.skip = skipped.join(',') || undefined;

  const notesDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gamut-codemods-'));
  const warningsDir = fs.mkdtempSync(
    path.join(os.tmpdir(), 'gamut-codemods-warnings-')
  );
  try {
    heading('source files');
    const result = await Runner.run(
      path.join(__dirname, 'transform.js'),
      sourceFiles(opts.paths),
      {
        preset: preset.name,
        only: opts.only,
        skip: opts.skip,
        notesDir,
        warningsDir,
        dry: opts.dry,
        extensions: 'ts,tsx,js,jsx,mjs,cjs,mts,cts',
        /* .d.ts stays in: Emotion theme augmentations import gamut-styles. */
        parser: 'tsx',
        babel: false,
        verbose: 0,
      }
    );

    fs.readdirSync(notesDir).forEach((key) =>
      notes.add(decodeURIComponent(key))
    );

    /* File migrations record their warnings too, so the grouped report counts them. */
    const { changed, updated } = runFileMigrations(
      preset,
      opts,
      (key) => notes.add(key),
      warningsDir
    );
    printWarnings(warningsDir, new Set(preset.manifest.roles ?? []));

    heading('config and stylesheet files');
    skipLines.forEach((line) => console.log(line));
    updated.forEach((line) => console.log(line));
    console.log(`${changed} file(s) ${opts.dry ? 'would change' : 'changed'}`);

    if (opts.report && opts.dry) {
      heading(
        'leftovers skipped in --dry (nothing was written, so everything would show up)'
      );
    } else if (opts.report && preset.leftovers) {
      const hits = preset.leftovers(opts.paths);
      heading(`leftovers (${hits.length})`);
      hits.forEach((hit) =>
        console.log(
          `${hit.file}:${hit.line}  ${hit.text}${
            hit.note ? `  (${hit.note})` : ''
          }`
        )
      );
    }

    if (!opts.dry) printChecklist(preset, notes);
    return result.error > 0 ? 1 : 0;
  } finally {
    fs.rmSync(notesDir, { recursive: true, force: true });
    fs.rmSync(warningsDir, { recursive: true, force: true });
  }
};
