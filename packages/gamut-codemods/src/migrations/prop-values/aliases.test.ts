import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { applyTransform } from 'jscodeshift/src/testUtils';
import { afterEach, describe, expect, it } from 'vitest';

import * as transform from '../../transform';
import { setTypeScriptFor } from './aliases';

/*
  A small project shaped like the platform's: a root tsconfig that doesn't
  include the sub-project and only references it, and `#app/*` mapped to two
  targets in order.
*/
const project = () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'alias-project-'));
  const sub = path.join(root, 'sub');
  fs.mkdirSync(path.join(sub, 'shared'), { recursive: true });
  fs.mkdirSync(path.join(sub, 'stubs'), { recursive: true });
  fs.writeFileSync(
    path.join(root, 'tsconfig.json'),
    JSON.stringify({
      files: [],
      references: [{ path: './sub/tsconfig.json' }],
    })
  );
  fs.writeFileSync(
    path.join(sub, 'tsconfig.json'),
    JSON.stringify({
      compilerOptions: { paths: { '#app/*': ['./shared/*', './stubs/*'] } },
      include: ['**/*'],
    })
  );
  fs.writeFileSync(
    path.join(sub, 'shared', 'Btn.tsx'),
    "import { StrokeButton } from '@skillsoft/gamut';\nexport const Btn = styled(StrokeButton)({});\n"
  );
  fs.writeFileSync(
    path.join(sub, 'stubs', 'Btn.tsx'),
    "import { StrokeButton } from '@skillsoft/gamut';\nexport const Btn = StrokeButton;\n"
  );
  const page = path.join(sub, 'page.tsx');
  fs.writeFileSync(
    page,
    "import { Box } from '@skillsoft/gamut';\nimport { Btn } from '#app/Btn';\n\nexport const Page = () => (\n  <Box>\n    <Btn size=\"small\">Go</Btn>\n  </Box>\n);\n"
  );
  return { page };
};

const run = (file: string) => {
  const warnings: string[] = [];
  const source = fs.readFileSync(file, 'utf8');
  const out = applyTransform(
    transform,
    {
      preset: 'size-and-alignment',
      only: 'prop-values',
      onWarn: (w: string) => warnings.push(w),
    },
    { source, path: file },
    { parser: 'tsx' }
  );
  return { out: out || source, warnings };
};

describe('path aliases', () => {
  it('follows #app/* through the governing tsconfig and warns on its wrapper', () => {
    const { page } = project();
    const { out, warnings } = run(page);
    expect(warnings.join('\n')).toContain('Btn wraps StrokeButton');
    expect(out).toContain('/* prop-values: Btn wraps StrokeButton');
  });

  it('takes the first target that exists', () => {
    const { page } = project();
    const stubs = path.join(path.dirname(page), 'stubs', 'Btn.tsx');
    // The stub is a plain alias, so warning only happens if the shared file wins.
    expect(fs.existsSync(stubs)).toBe(true);
    const { warnings } = run(page);
    expect(warnings.join('\n')).toContain('Btn wraps StrokeButton');
  });

  it('leaves imports alone when no tsconfig maps them', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'alias-none-'));
    const file = path.join(dir, 'page.tsx');
    fs.writeFileSync(
      file,
      "import { Box } from '@skillsoft/gamut';\nimport { Btn } from '#app/Btn';\n\nexport const Page = () => <Btn size=\"small\"><Box /></Btn>;\n"
    );
    const { warnings } = run(file);
    expect(warnings).toEqual([]);
  });
});

describe('without TypeScript', () => {
  afterEach(() => setTypeScriptFor());

  it('warns once and marks once, on the first # import, and follows no alias', () => {
    setTypeScriptFor(() => undefined);
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'alias-missing-'));
    const file = path.join(dir, 'page.tsx');
    fs.writeFileSync(
      file,
      "import { Box } from '@skillsoft/gamut';\nimport { Btn } from '#app/Btn';\nimport { Card } from '#app/Card';\n\nexport const Page = () => <Btn size=\"small\"><Box /><Card /></Btn>;\n"
    );
    const { out, warnings } = run(file);
    const notes = warnings.filter((w) => w.includes('Path aliases (#…)'));
    expect(notes).toHaveLength(1);
    expect(out.split('/* prop-values: Path aliases').length - 1).toBe(1);
    expect(out).toContain("import { Btn } from '#app/Btn';");
  });
});
