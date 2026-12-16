import fs from 'node:fs';
import path from 'node:path';

import { walk } from './leftovers';

const FIELDS = [
  'dependencies',
  'devDependencies',
  'peerDependencies',
  'optionalDependencies',
] as const;

type Deps = Partial<Record<(typeof FIELDS)[number], Record<string, string>>>;

const readDeps = (file: string): Deps => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8')) as Deps;
  } catch {
    return {};
  }
};

/*
  Every package.json under the roots, plus the nearest one above each root up
  to the git root (running on a subfolder of a monorepo still depends on the
  root package.json).
*/
const packageJsonFiles = (roots: string[]) => {
  const files = new Set<string>();
  for (const root of roots) {
    const isDir = fs.statSync(root).isDirectory();
    for (
      let dir = isDir ? root : path.dirname(root);
      dir !== path.dirname(dir);
      dir = path.dirname(dir)
    ) {
      const file = path.join(dir, 'package.json');
      if (fs.existsSync(file)) {
        files.add(file);
        break;
      }
      if (fs.existsSync(path.join(dir, '.git'))) break;
    }
    if (!isDir) continue;
    for (const file of walk(root)) {
      if (path.basename(file) === 'package.json') files.add(file);
    }
  }
  return [...files];
};

/* Every range `pkg` is listed at in the package.json files for the roots. */
export const findPackageRanges = (roots: string[], pkg: string) =>
  packageJsonFiles(roots).flatMap((file) => {
    const deps = readDeps(file);
    return FIELDS.flatMap((field) => deps[field]?.[pkg] ?? []);
  });

/*
  Every package name listed in those package.json files. One walk and one read
  per file, however many names a caller checks against the result.
*/
export const listedPackages = (roots: string[]) => {
  const names = new Set<string>();
  for (const file of packageJsonFiles(roots)) {
    const deps = readDeps(file);
    for (const field of FIELDS) {
      for (const name of Object.keys(deps[field] ?? {})) names.add(name);
    }
  }
  return names;
};
