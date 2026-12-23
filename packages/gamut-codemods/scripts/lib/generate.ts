/* eslint-disable no-console -- a script; stdout is the interface. */
/*
  Shared by the generators in scripts/. A generator builds its source as a
  string; this formats it with prettier, then writes it, or with --check
  compares it to the file already there and exits 1 when they differ.
*/
import fs from 'node:fs';
import path from 'node:path';

import prettier from 'prettier';

/* The gamut-codemods package root, from scripts/lib. */
export const PKG = path.resolve(__dirname, '..', '..');

/* `--out <file>` and `--check` from argv, with `defaultOut` when no --out. */
export const parseArgs = (argv: string[], defaultOut: string) => {
  const args = argv.slice(2);
  const outFlag = args.indexOf('--out');
  return {
    out: outFlag === -1 ? defaultOut : path.resolve(args[outFlag + 1]),
    check: args.includes('--check'),
  };
};

/* Formats `source` like the repo does, then writes it or checks it. */
export const writeGenerated = async (
  source: string,
  {
    out,
    check,
    regenerate,
  }: { out: string; check: boolean; regenerate: string }
) => {
  const formatted = await prettier.format(source, {
    parser: 'typescript',
    ...(await prettier.resolveConfig(out)),
  });
  if (check) {
    const current = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : '';
    if (current !== formatted) {
      console.error(`${out} is out of date; run ${regenerate}`);
      process.exit(1);
    }
    console.log(`${out} is up to date`);
    return;
  }
  fs.writeFileSync(out, formatted);
};
