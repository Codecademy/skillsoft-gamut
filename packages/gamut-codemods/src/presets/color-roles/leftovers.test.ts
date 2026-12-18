import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { colorRolesPreset } from './index';

describe('color-roles leftovers', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'color-roles-left-'));
  const source = path.join(dir, 'Card.tsx');
  const sheet = path.join(dir, 'theme.css');
  const notes = path.join(dir, 'NOTES.md');
  fs.writeFileSync(source, "const a = 1; // color-roles: 'navy' is pending\n");
  fs.writeFileSync(sheet, '.a { color: red; /* color-roles: check */ }\n');
  fs.writeFileSync(notes, '/* color-roles: not a source file */\n');

  it('finds leftover comments under a directory, in source and stylesheets only', () => {
    const hits = colorRolesPreset.leftovers!([dir]).map((h) => h.file);
    expect(hits.sort()).toEqual([source, sheet].sort());
  });

  it('reads a single file given as the root', () => {
    const hits = colorRolesPreset.leftovers!([source]);
    expect(hits).toHaveLength(1);
    expect(hits[0].line).toBe(1);
  });
});
