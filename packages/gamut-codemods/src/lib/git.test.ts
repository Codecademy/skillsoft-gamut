import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { dirtyTreeReason } from './git';

const tmp = () =>
  fs.mkdtempSync(path.join(os.tmpdir(), 'gamut-codemods-test-'));

describe('dirtyTreeReason', () => {
  const git = (cwd: string, ...args: string[]) =>
    execFileSync('git', args, { cwd, stdio: 'ignore' });

  it('refuses outside a git repo, and on uncommitted changes', () => {
    const dir = tmp();
    expect(dirtyTreeReason(dir)).toMatch(/not inside a git repository/);

    git(dir, 'init', '-q');
    fs.writeFileSync(path.join(dir, 'a.ts'), '');
    expect(dirtyTreeReason(dir)).toMatch(/uncommitted changes/);

    git(dir, 'add', '-A');
    git(dir, '-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-qm', 'x');
    expect(dirtyTreeReason(dir)).toBeNull();
  });

  it('checks only the file a file target names', () => {
    const dir = tmp();
    git(dir, 'init', '-q');
    fs.writeFileSync(path.join(dir, 'package.json'), '{}');
    git(dir, 'add', '-A');
    git(dir, '-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-qm', 'x');

    fs.writeFileSync(path.join(dir, 'notes.md'), 'untracked');
    expect(dirtyTreeReason(path.join(dir, 'package.json'))).toBeNull();

    fs.writeFileSync(path.join(dir, 'package.json'), '{"a":1}');
    expect(dirtyTreeReason(path.join(dir, 'package.json'))).toMatch(
      /uncommitted changes/
    );
  });
});
