import fs from 'node:fs';
import path from 'node:path';

import { applyTransform } from 'jscodeshift/src/testUtils';
import { describe, expect, it } from 'vitest';

import { presets } from './presets';
import * as transform from './transform';

/*
  Fixture-driven. Every `<case>.input.<ext>` in a migration's
  __testfixtures__ runs through that migration alone and must match
  `<case>.output.<ext>`. An optional `<case>.warnings.json` lists substrings
  that must each appear in some warning. `{{version}}` in an output stands
  for this package's version. Adding a case means adding files, not code.
*/

const { version } = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../package.json'), 'utf8')
) as { version: string };

interface Case {
  name: string;
  ext: string;
  input: string;
  output: string;
  warnings: string[];
  absent: string[];
}

const readCases = (dir: string): Case[] => {
  if (!fs.existsSync(dir)) return [];
  const read = (f: string) => fs.readFileSync(path.join(dir, f), 'utf8');
  return fs
    .readdirSync(dir)
    .filter((f) => f.includes('.input.'))
    .map((input) => {
      const [name, ext] = input.split('.input.');
      const warnings = `${name}.warnings.json`;
      return {
        name,
        ext,
        input: read(input),
        output: read(`${name}.output.${ext}`).replace(/{{version}}/g, version),
        warnings: fs.existsSync(path.join(dir, warnings))
          ? (JSON.parse(read(warnings)) as string[])
          : [],
        absent: fs.existsSync(path.join(dir, `${name}.absent.json`))
          ? (JSON.parse(read(`${name}.absent.json`)) as string[])
          : [],
      };
    });
};

const fixtureDir = (migration: string) =>
  path.join(__dirname, 'migrations', migration, '__testfixtures__');

const expectWarnings = (actual: string[], expected: string[]) => {
  for (const needle of expected) {
    expect(actual.join('\n')).toContain(needle);
  }
};

/* Substrings that must not appear in any warning: a warning that is false for the output. */
const expectAbsent = (actual: string[], unexpected: string[]) => {
  for (const needle of unexpected) {
    expect(actual.join('\n')).not.toContain(needle);
  }
};

const runSource = (
  preset: string,
  source: string,
  only?: string,
  file = 'fixture.tsx'
) => {
  const warnings: string[] = [];
  const out = applyTransform(
    transform,
    { preset, only, onWarn: (w: string) => warnings.push(w) },
    { source, path: file },
    { parser: 'tsx' }
  );
  return { out: out || source, warnings };
};

describe.each(Object.values(presets))('preset $name', (preset) => {
  for (const migration of preset.migrations) {
    const cases = readCases(fixtureDir(migration.name));
    if (cases.length === 0) continue;

    describe(migration.name, () => {
      it.each(cases)('$name', (c) => {
        if (migration.kind === 'file') {
          const warnings: string[] = [];
          const out = migration.run({
            source: c.input,
            manifest: preset.manifest,
            warn: (w) => warnings.push(w),
            note: () => {},
            /* Fixtures test the text; the project check is the CLI's. */
            usesGamut: () => true,
            usesVideo: () => true,
            transformSource: (code) => runSource(preset.name, code).out,
          });
          expect((out ?? c.input).trim()).toBe(c.output.trim());
          expectWarnings(warnings, c.warnings);

          /* Idempotent: a second run over the output changes nothing. */
          const again = migration.run({
            source: c.output,
            manifest: preset.manifest,
            warn: () => {},
            note: () => {},
            usesGamut: () => true,
            usesVideo: () => true,
            transformSource: (code) => runSource(preset.name, code).out,
          });
          expect((again ?? c.output).trim()).toBe(c.output.trim());
          return;
        }

        /* The real path, so a fixture's relative imports resolve beside it. */
        const { out, warnings } = runSource(
          preset.name,
          c.input,
          migration.name,
          path.join(fixtureDir(migration.name), `${c.name}.input.${c.ext}`)
        );
        expect(out.trim()).toBe(c.output.trim());
        expectWarnings(warnings, c.warnings);
        expectAbsent(warnings, c.absent);

        /* Idempotent: a second run over the output changes nothing. */
        expect(
          runSource(preset.name, c.output, migration.name).out.trim()
        ).toBe(c.output.trim());
      });
    });
  }

  /* scope-swap's end-to-end cases sit at the top; other presets' in a folder named for them. */
  const endToEnd = readCases(
    path.join(
      __dirname,
      '__testfixtures__',
      preset.name === 'scope-swap' ? '' : preset.name
    )
  );
  if (endToEnd.length > 0) {
    it.each(endToEnd)('every migration: $name', (c) => {
      expect(runSource(preset.name, c.input).out.trim()).toBe(c.output.trim());
    });
  }
});
