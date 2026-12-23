import type { Manifest } from './manifest';
import { listedPackages } from './package-ranges';

/*
  --target sets the version every new @skillsoft package is pinned to in
  package.json. A range or exact version is written as given. `commit:<sha>`
  points each package at its pkg.pr.new preview for that commit.

  The preview's own packages depend on each other at the same commit URL. A
  pin to the PR-number tarball is a different string, so yarn installs a second
  copy of gamut-styles, variance and the rest. Pinning to the commit URL
  matches those dependencies exactly.
*/
export const COMMIT_PREFIX = 'commit:';

const FULL_SHA = /^[0-9a-f]{40}$/;

export const previewUrl = (pkg: string, sha: string) =>
  `https://pkg.pr.new/Codecademy/skillsoft-gamut/${pkg}@${sha}`;

export const parseTarget = (raw: string): string => {
  const target = raw.trim();
  if (!target) {
    throw new Error('--target needs a version, range, or commit:<sha>');
  }
  if (target.startsWith('pr:')) {
    throw new Error(
      `--target=${target} is not supported. Use commit:<sha> with the PR head's full SHA: the PR-number tarball gets a second copy of each package installed.`
    );
  }
  if (target.startsWith(COMMIT_PREFIX)) {
    const sha = target.slice(COMMIT_PREFIX.length);
    if (!FULL_SHA.test(sha)) {
      throw new Error(
        `--target=${target} needs the full 40-character commit SHA of the PR head (gh pr view <n> --json headRefOid).`
      );
    }
  }
  return target;
};

export const withTarget = (
  manifest: Manifest,
  target: string | undefined
): Manifest => {
  /* A preset with no package versions (color-roles) has nothing to pin. */
  if (!target || !('targetVersions' in manifest)) return manifest;
  const pinned = Object.fromEntries(
    Object.keys(manifest.targetVersions).map((pkg) => [
      pkg,
      target.startsWith(COMMIT_PREFIX)
        ? previewUrl(pkg, target.slice(COMMIT_PREFIX.length))
        : target,
    ])
  );
  return { ...manifest, targetVersions: pinned };
};

/*
  True when package.json under the paths lists a package this preset renames
  or removes, so the run would add pinned @skillsoft entries.
*/
export const needsTarget = (roots: string[], manifest: Manifest) => {
  const listed = listedPackages(roots);
  return [
    ...Object.keys(manifest.packages ?? {}),
    ...Object.keys(manifest.removedPackages ?? {}),
  ].some((pkg) => listed.has(pkg));
};
