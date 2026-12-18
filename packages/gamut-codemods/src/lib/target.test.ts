import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import type { Manifest } from './manifest';
import { needsTarget, parseTarget, withTarget } from './target';

const manifest = {
  packages: { '@codecademy/gamut': { to: '@skillsoft/gamut' } },
  removedPackages: {},
  targetVersions: {
    '@skillsoft/gamut': '^0.0.1',
    '@skillsoft/variance': '^0.0.1',
  },
} as unknown as Manifest;

describe('parseTarget', () => {
  it('keeps a range or version as written', () => {
    expect(parseTarget('^0.0.1')).toBe('^0.0.1');
    expect(parseTarget(' 0.0.2 ')).toBe('0.0.2');
  });

  it('accepts commit:<sha> for a preview', () => {
    expect(parseTarget('commit:2141c94e20ffb9ecf7bb4e3a6aabf1be3b281c69')).toBe(
      'commit:2141c94e20ffb9ecf7bb4e3a6aabf1be3b281c69'
    );
  });

  it('rejects an empty value and a commit that is not a full SHA', () => {
    expect(() => parseTarget('  ')).toThrow(/needs a version/);
    expect(() => parseTarget('commit:2141c94')).toThrow(/40-character/);
    expect(() => parseTarget('pr:53')).toThrow(/commit:<sha>/);
  });
});

describe('withTarget', () => {
  it('returns the manifest unchanged without a target', () => {
    expect(withTarget(manifest, undefined)).toBe(manifest);
  });

  it('returns a manifest with no package versions unchanged', () => {
    const noVersions = {
      packages: {},
      removedPackages: {},
    } as unknown as Manifest;
    expect(withTarget(noVersions, '^0.0.1')).toBe(noVersions);
  });

  it('pins every new package to a range', () => {
    expect(withTarget(manifest, '0.0.2').targetVersions).toEqual({
      '@skillsoft/gamut': '0.0.2',
      '@skillsoft/variance': '0.0.2',
    });
  });

  it('points every new package at its pkg.pr.new preview', () => {
    expect(
      withTarget(manifest, 'commit:2141c94e20ffb9ecf7bb4e3a6aabf1be3b281c69')
        .targetVersions
    ).toEqual({
      '@skillsoft/gamut':
        'https://pkg.pr.new/Codecademy/skillsoft-gamut/@skillsoft/gamut@2141c94e20ffb9ecf7bb4e3a6aabf1be3b281c69',
      '@skillsoft/variance':
        'https://pkg.pr.new/Codecademy/skillsoft-gamut/@skillsoft/variance@2141c94e20ffb9ecf7bb4e3a6aabf1be3b281c69',
    });
  });
});

describe('needsTarget', () => {
  const project = (pkg: Record<string, unknown>) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'target-test-'));
    fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify(pkg));
    return dir;
  };

  it('is true when package.json lists a package the preset renames', () => {
    const dir = project({ dependencies: { '@codecademy/gamut': '^73.0.0' } });
    expect(needsTarget([dir], manifest)).toBe(true);
  });

  it('is false when package.json only has new names', () => {
    const dir = project({ dependencies: { '@skillsoft/gamut': '^0.0.1' } });
    expect(needsTarget([dir], manifest)).toBe(false);
  });
});
