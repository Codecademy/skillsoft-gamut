import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { applyTransform } from 'jscodeshift/src/testUtils';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { appendWarning, readWarnings } from './lib/warning-store';
import * as transform from './transform';

/*
  A file path can be far past the 255-byte name limit once encoded. The
  warnings file is named by a hash and carries the path in each record, so
  a long path still gets its warnings through.
*/

const longPath = `/${'deeply-nested-folder/'.repeat(12)}Component.tsx`;

let dir: string;

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'warning-store-test-'));
});

afterEach(() => {
  fs.rmSync(dir, { recursive: true, force: true });
});

describe('warning store', () => {
  it('records a warning whose encoded path is longer than a file name allows', () => {
    expect(encodeURIComponent(longPath).length).toBeGreaterThan(255);

    appendWarning(dir, {
      file: longPath,
      migration: 'color-roles',
      line: 7,
      message: 'a warning',
    });

    expect(readWarnings(dir)).toEqual([
      {
        file: longPath,
        migration: 'color-roles',
        line: 7,
        message: 'a warning',
      },
    ]);
  });

  it('writes a transform warning for a long path without failing', () => {
    applyTransform(
      transform,
      { preset: 'color-roles', warningsDir: dir },
      { source: `const A = () => <Box bg="navy-500" />;\n`, path: longPath },
      { parser: 'tsx' }
    );

    const warnings = readWarnings(dir);
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings.every((w) => w.file === longPath)).toBe(true);
  });
});
