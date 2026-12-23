import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { sizeAndAlignment } from './index';

describe('size-and-alignment leftovers', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'size-left-'));
  const source = path.join(dir, 'Menu.tsx');
  const notes = path.join(dir, 'NOTES.md');
  fs.writeFileSync(
    source,
    "type Props = {\n  /* prop-values: size is typed with old values */ size?: 'small';\n};\n"
  );
  fs.writeFileSync(notes, '/* prop-values: not a source file */\n');

  it('lists the markers a run left, in source files only', () => {
    const hits = sizeAndAlignment.leftovers!([dir]);
    expect(hits).toEqual([
      {
        file: source,
        line: 2,
        text: "/* prop-values: size is typed with old values */ size?: 'small';",
      },
    ]);
  });
});
