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

  it('accepts pr:<n> for a preview', () => {
    expect(parseTarget('pr:53')).toBe('pr:53');
  });

  it('rejects an empty value and a non-numeric PR', () => {
    expect(() => parseTarget('  ')).toThrow(/needs a version/);
    expect(() => parseTarget('pr:abc')).toThrow(/pr:<n>/);
  });
});

describe('withTarget', () => {
  it('returns the manifest unchanged without a target', () => {
    expect(withTarget(manifest, undefined)).toBe(manifest);
  });

  it('pins every new package to a range', () => {
    expect(withTarget(manifest, '0.0.2').targetVersions).toEqual({
      '@skillsoft/gamut': '0.0.2',
      '@skillsoft/variance': '0.0.2',
    });
  });

  it('points every new package at its pkg.pr.new preview', () => {
    expect(withTarget(manifest, 'pr:53').targetVersions).toEqual({
      '@skillsoft/gamut':
        'https://pkg.pr.new/Codecademy/skillsoft-gamut/@skillsoft/gamut@53.tgz',
      '@skillsoft/variance':
        'https://pkg.pr.new/Codecademy/skillsoft-gamut/@skillsoft/variance@53.tgz',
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
