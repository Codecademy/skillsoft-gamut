import fs from 'node:fs';
import path from 'node:path';

import { walk } from './leftovers';

const SOURCE = /\.(m?[jt]sx?|c[jt]s|mdx?)$/;
const GAMUT_SPECIFIER = /['"`](?:@codecademy|@skillsoft)\/gamut[\w./-]*['"`]/;

const GAMUT_VIDEO_PATH =
  /['"`](?:@codecademy|@skillsoft)\/gamut\/Video[\w/-]*['"`]/;
const IMPORT =
  /import\s[^;]*?from\s*['"`]((?:@codecademy|@skillsoft)\/gamut[\w./-]*)['"`]/g;
const VIDEO_NAME = /\b(?:Video|VideoProps|MarkdownVideo)\b/;

/* True when the file imports a Video name from gamut, or reaches the Video subpath. */
const usesVideoIn = (source: string) => {
  if (GAMUT_VIDEO_PATH.test(source)) return true;
  for (const match of source.matchAll(IMPORT)) {
    const clause = match[0].slice(0, match[0].lastIndexOf('from'));
    if (VIDEO_NAME.test(clause)) return true;
  }
  return false;
};

/*
  The directories whose source, at any depth, passes `test`. Each roots' files
  are read once: a matching file marks its own directory and every ancestor.
  Checking each directory's subtree on its own re-read every file once per
  ancestor directory.
*/
const directoriesContaining = (
  roots: string[],
  test: (source: string) => boolean
) => {
  const hits = new Set<string>();
  for (const root of roots) {
    const files = fs.statSync(root).isDirectory() ? walk(root) : [root];
    for (const file of files) {
      if (!SOURCE.test(file) || !test(fs.readFileSync(file, 'utf8'))) continue;
      for (
        let dir = path.dirname(file);
        !hits.has(dir);
        dir = path.dirname(dir)
      ) {
        hits.add(dir);
      }
    }
  }
  return hits;
};

/*
  The check runs on first use and is shared by every file after that. A file
  answers true when the source under its directory passes `test`.
*/
const usageIn = (roots: string[], test: (source: string) => boolean) => {
  let dirs: Set<string> | undefined;
  return (file: string) => {
    dirs ??= directoriesContaining(roots, test);
    return dirs.has(path.dirname(file));
  };
};

/* Whether the source under a file's directory imports a gamut Video name. */
export const videoUsage = (roots: string[]) => usageIn(roots, usesVideoIn);

/*
  Whether the source under a file's directory imports gamut, under either
  scope or any subpath. A worker in a repo that also has a gamut app never
  imports it, and warnings about gamut's behaviour don't apply there.
*/
export const gamutUsage = (roots: string[]) =>
  usageIn(roots, (source) => GAMUT_SPECIFIER.test(source));
