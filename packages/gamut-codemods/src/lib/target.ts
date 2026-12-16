import type { Manifest } from './manifest';
import { findPackageRanges } from './package-ranges';

/*
  --target sets the version every new @skillsoft package is pinned to in
  package.json. A range or exact version is written as given. `pr:<n>`
  points each package at its pkg.pr.new preview for pull request n.
*/
export const PR_PREFIX = 'pr:';

const PR_TARGET = /^pr:\d+$/;

export const previewUrl = (pkg: string, pr: string) =>
  `https://pkg.pr.new/Codecademy/skillsoft-gamut/${pkg}@${pr}.tgz`;

export const parseTarget = (raw: string): string => {
  const target = raw.trim();
  if (!target) throw new Error('--target needs a version, range, or pr:<n>');
  if (target.startsWith(PR_PREFIX) && !PR_TARGET.test(target)) {
    throw new Error(`--target=${target} is not a PR number. Use pr:<n>.`);
  }
  return target;
};

export const withTarget = (
  manifest: Manifest,
  target: string | undefined
): Manifest => {
  if (!target) return manifest;
  const pinned = Object.fromEntries(
    Object.keys(manifest.targetVersions).map((pkg) => [
      pkg,
      target.startsWith(PR_PREFIX)
        ? previewUrl(pkg, target.slice(PR_PREFIX.length))
        : target,
    ])
  );
  return { ...manifest, targetVersions: pinned };
};

/*
  True when package.json under the paths lists a package this preset renames
  or removes, so the run would add pinned @skillsoft entries.
*/
export const needsTarget = (roots: string[], manifest: Manifest) =>
  [
    ...Object.keys(manifest.packages ?? {}),
    ...Object.keys(manifest.removedPackages ?? {}),
  ].some((pkg) => findPackageRanges(roots, pkg).length > 0);
