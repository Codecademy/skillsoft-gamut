#!/usr/bin/env node
/* eslint-disable no-console -- CLI; the console is its output. */
import { watch } from 'node:fs';
import { dirname, extname, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';

import { createJiti } from 'jiti';

import { staleFiles, ThemeCheckError, writeTheme } from './generate';
import type { ThemeInput } from './themeInput';

const USAGE = `Usage: gamut-system build <theme file> [--out <dir>] [--watch | --check]

  <theme file>   A .ts, .js or .json file whose default export is the theme
                 (defineTheme({ name, hues, ... })).
  --out <dir>    Where the files go. Defaults to a folder named after the
                 theme, next to the theme file.
  --watch        Regenerate whenever the theme file, or a file next to it,
                 changes.
  --check        Write nothing; exit 1 if the files in --out are missing or
                 out of date. For CI.

Writes values.ts, tokens.css and DTCG JSON (palette, light, dark). Refuses a
theme that fails a contrast or separation check, and says which.`;

const fail = (message: string): never => {
  console.error(message);
  process.exit(1);
};

const { values: flags, positionals } = (() => {
  try {
    return parseArgs({
      allowPositionals: true,
      options: {
        out: { type: 'string', short: 'o' },
        watch: { type: 'boolean', short: 'w' },
        check: { type: 'boolean' },
        help: { type: 'boolean', short: 'h' },
      },
    });
  } catch (e) {
    return fail(`${(e as Error).message}\n\n${USAGE}`);
  }
})();

if (flags.help) {
  console.log(USAGE);
  process.exit(0);
}
const [command, file] = positionals;
if (command !== 'build' || !file) fail(USAGE);
if (flags.watch && flags.check) fail('--watch and --check go separately.');

const themeFile = resolve(file);

/* Fresh every time, so a watched edit is picked up, imports included. */
const loadThemeInput = async (): Promise<ThemeInput> => {
  const jiti = createJiti(import.meta.url, {
    moduleCache: false,
    fsCache: false,
  });
  const themeInput = await jiti.import<ThemeInput>(themeFile, {
    default: true,
  });
  if (!themeInput?.name || themeInput.hues?.primary === undefined) {
    throw new Error(
      `${file}: the default export has to be a theme with a name and hues.primary`
    );
  }
  return themeInput;
};

const outFor = (themeInput: ThemeInput) =>
  flags.out ? resolve(flags.out) : resolve(dirname(themeFile), themeInput.name);

const show = (path: string) => relative(process.cwd(), path) || '.';

const report = (e: unknown) => {
  if (e instanceof ThemeCheckError) {
    console.error(e.message);
    console.error(
      'Pick other hues, or a palette or role override, and run again.'
    );
  } else {
    console.error(e instanceof Error ? e.message : e);
  }
};

let lastOut: string | undefined;

const build = async (): Promise<boolean> => {
  try {
    const themeInput = await loadThemeInput();
    const out = outFor(themeInput);
    lastOut = out;
    if (flags.check) {
      const stale = await staleFiles(themeInput, out);
      if (stale.length) {
        console.error(
          `"${themeInput.name}" is out of date: ${stale
            .map(show)
            .join(', ')}\nRun gamut-system build ${file}${
            flags.out ? ` --out ${flags.out}` : ''
          }.`
        );
        return false;
      }
      console.log(`"${themeInput.name}" is up to date in ${show(out)}`);
      return true;
    }
    const written = await writeTheme(themeInput, out);
    console.log(
      written.length
        ? `wrote "${themeInput.name}" to ${show(out)}: ${written
            .map((p) => relative(out, p))
            .join(', ')}`
        : `"${themeInput.name}" unchanged in ${show(out)}`
    );
    return true;
  } catch (e) {
    report(e);
    return false;
  }
};

const ok = await build();

if (!flags.watch) process.exit(ok ? 0 : 1);

/*
 * Watches the theme file's folder, not only the file, so a theme that
 * imports another (a shared base) rebuilds when either changes. The output
 * folder is skipped, or every build would trigger the next.
 */
const SOURCES = new Set([
  '.ts',
  '.mts',
  '.cts',
  '.js',
  '.mjs',
  '.cjs',
  '.json',
]);
let timer: NodeJS.Timeout | undefined;
let running = false;
let again = false;
const rebuild = async () => {
  if (running) {
    again = true;
    return;
  }
  running = true;
  do {
    again = false;
    await build();
  } while (again);
  running = false;
};
watch(dirname(themeFile), (_, name) => {
  if (!name || !SOURCES.has(extname(name))) return;
  const path = resolve(dirname(themeFile), name);
  const inOut =
    lastOut &&
    lastOut !== dirname(themeFile) &&
    !relative(lastOut, path).startsWith('..');
  if (inOut || path === lastOut) return;
  clearTimeout(timer);
  timer = setTimeout(() => {
    rebuild().catch(report);
  }, 50);
});
console.log(`watching ${show(dirname(themeFile))} for changes`);
