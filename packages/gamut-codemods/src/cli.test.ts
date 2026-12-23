import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import type { API, FileInfo } from 'jscodeshift';
import jscodeshift from 'jscodeshift';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { main, parseArgs } from './cli';
import transform, { type TransformOptions } from './transform';

/*
  Drives the real CLI. jscodeshift's Runner normally spawns workers that
  load a built transform.js; here it's replaced with an in-process loop
  over the same transform, so these tests run against source and count
  toward coverage. cli.ts loads the Runner with require(), which vi.mock
  can't intercept, so spy on the shared CommonJS module object instead.
*/
const Runner = require('jscodeshift/src/Runner') as {
  run: (...args: unknown[]) => unknown;
};
const mockRun = vi.fn();

const SOURCE_EXT = /\.(m?[jt]sx?|c[jt]s)$/;

/* The CLI hands the runner files; the runner keeps the source extensions. */
const listSources = (target: string): string[] =>
  fs.statSync(target).isDirectory()
    ? fs
        .readdirSync(target)
        .flatMap((name) => listSources(path.join(target, name)))
    : SOURCE_EXT.test(target)
    ? [target]
    : [];

const simulateRunner = async (
  _transformFile: string,
  paths: string[],
  options: Record<string, unknown>
) => {
  const api = {
    jscodeshift: jscodeshift.withParser('tsx'),
    // eslint-disable-next-line no-console -- the runner under test prints its reports
    report: (message: string) => console.log(message),
    stats: () => {},
  };
  for (const file of paths.flatMap(listSources)) {
    const source = fs.readFileSync(file, 'utf8');
    const out = transform(
      { path: file, source } as FileInfo,
      api as unknown as API,
      options as TransformOptions
    );
    if (out && !options.dry) fs.writeFileSync(file, out);
  }
  return { error: 0 };
};

const project = (files: Record<string, string>) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gamut-cli-test-'));
  for (const [name, text] of Object.entries(files)) {
    const file = path.join(dir, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
  }
  return dir;
};

const read = (dir: string, name: string) =>
  fs.readFileSync(path.join(dir, name), 'utf8');

const POST = `import { Box, Markdown, Video } from '@codecademy/gamut';

export const Post = ({ text, url }: { text: string; url: string }) => (
  <Box>
    <Markdown text={text} />
    <Video videoUrl={url} />
  </Box>
);
`;

let logs: string[];
let errors: string[];

beforeEach(() => {
  logs = [];
  errors = [];
  vi.spyOn(console, 'log').mockImplementation((...args) => {
    logs.push(args.join(' '));
  });
  vi.spyOn(console, 'error').mockImplementation((...args) => {
    errors.push(args.join(' '));
  });
  mockRun.mockReset();
  mockRun.mockImplementation(simulateRunner);
  vi.spyOn(Runner, 'run').mockImplementation((...args) => mockRun(...args));
});

afterEach(() => {
  vi.restoreAllMocks();
});

const output = () => logs.join('\n');

describe('main: no-op paths', () => {
  it('lists presets and their migrations', async () => {
    expect(await main(['list'])).toBe(0);
    expect(output()).toMatch(/scope-swap/);
  });

  it('prints usage for --help and for a missing path', async () => {
    expect(await main(['--help'])).toBe(0);
    expect(output()).toMatch(/Usage: gamut-codemods/);

    logs = [];
    expect(await main(['scope-swap'])).toBe(1);
    expect(output()).toMatch(/Usage: gamut-codemods/);
  });

  it('rejects an unknown preset', async () => {
    await expect(main(['no-such-preset', '/tmp'])).rejects.toThrow(
      /unknown preset 'no-such-preset'/
    );
  });
});

describe('main: refusing to write', () => {
  it('refuses a target outside git without --force', async () => {
    const dir = project({ 'package.json': '{}' });
    expect(await main(['scope-swap', dir])).toBe(1);
    expect(errors.join('\n')).toMatch(/not inside a git repository/);
    expect(errors.join('\n')).toMatch(/--force/);
    expect(mockRun).not.toHaveBeenCalled();
  });

  it('refuses a dirty git tree without --force', async () => {
    const dir = project({ 'src/a.ts': 'export {};\n' });
    const git = (...args: string[]) =>
      execFileSync('git', args, { cwd: dir, stdio: 'ignore' });
    git('init', '-q');
    expect(await main(['scope-swap', dir])).toBe(1);
    expect(errors.join('\n')).toMatch(/uncommitted changes/);
  });
});

describe('main: full run', () => {
  it('rewrites sources, manifests, and docs, then prints the checklist', async () => {
    const dir = project({
      'src/Post.tsx': POST,
      'docs/story.mdx': "import { Box } from '@codecademy/gamut';\n\n# Hi\n",
      'package.json': JSON.stringify({
        name: 'app',
        dependencies: {
          '@codecademy/gamut': '^73.0.0',
          '@codecademy/gamut-kit': '^73.0.0',
        },
      }),
      'jest.config.js':
        "module.exports = { moduleNameMapper: { '^@codecademy/gamut/(.*)$': '<rootDir>/x/$1' } };\n",
    });

    expect(await main(['scope-swap', dir, '--force', '--target=^0.0.1'])).toBe(
      0
    );

    expect(read(dir, 'src/Post.tsx')).toContain("from '@skillsoft/gamut'");
    expect(read(dir, 'docs/story.mdx')).toContain("'@skillsoft/gamut'");
    expect(read(dir, 'package.json')).toContain('"@skillsoft/gamut"');
    expect(read(dir, 'package.json')).not.toContain('gamut-kit');

    const out = output();
    expect(out).toMatch(/file\(s\) changed/);
    expect(out).toMatch(/leftovers \(\d+\)/);
    expect(out).toMatch(/jest\.config\.js:1/);
    expect(out).toMatch(/next steps/);
    expect(out).toMatch(/gamut-kit is gone/);
    expect(out).toMatch(/Reinstall \(yarn\)/);
  });

  it('flags esmExternals: false in next.config', async () => {
    const dir = project({
      'src/Post.tsx': POST,
      'next.config.js':
        'module.exports = { experimental: { esmExternals: false } };\n',
    });
    expect(await main(['scope-swap', dir, '--force'])).toBe(0);
    expect(read(dir, 'next.config.js')).toContain('esmExternals: false');
    expect(output()).toMatch(/\[next-config\][^\n]*\n\s+\S*next\.config\.js/);
    expect(output()).toMatch(/Some next\.config files set/);
  });

  it('moves Video, adds Markdown overrides, and flags tsconfig lib', async () => {
    const dir = project({
      'src/Post.tsx': POST,
      'src/index.ts': "export * from '@codecademy/gamut';\n",
      'docs/reexport.mdx': "export * from '@codecademy/gamut';\n",
      'tsconfig.json': JSON.stringify({ compilerOptions: { lib: ['es2020'] } }),
    });

    expect(await main(['scope-swap', dir, '--force'])).toBe(0);

    const post = read(dir, 'src/Post.tsx');
    expect(post).toContain("from '@skillsoft/gamut/Video'");
    expect(post).toContain('iframeOverride');

    const out = output();
    expect(out).toMatch(/Video needs two peer dependencies/);
    expect(out).toMatch(/Some tsconfig files set "lib"/);
    expect(out).toMatch(
      /\[moved-exports\][^\n]*\n(\s+\S+\n)*\s+\S*src\/index\.ts:1/
    );
    expect(out).toMatch(
      /\[moved-exports\][^\n]*\n(\s+\S+\n)*\s+\S*reexport\.mdx:1/
    );
  });

  it('writes nothing under --dry and skips the checklist and leftovers', async () => {
    const pkg = JSON.stringify({
      dependencies: { '@codecademy/gamut': '^73.0.0' },
    });
    const dir = project({ 'src/Post.tsx': POST, 'package.json': pkg });
    expect(await main(['scope-swap', dir, '--dry'])).toBe(0);
    expect(read(dir, 'src/Post.tsx')).toBe(POST);
    expect(read(dir, 'package.json')).toBe(pkg);
    expect(output()).toMatch(/would update .*package\.json/);
    expect(output()).toMatch(/skipped in --dry/);
    expect(output()).not.toMatch(/next steps/);
  });

  it('skips the leftovers report with --no-report', async () => {
    const dir = project({ 'src/Post.tsx': POST });
    expect(await main(['scope-swap', dir, '--force', '--no-report'])).toBe(0);
    expect(output()).not.toMatch(/leftovers \(/);
    expect(output()).not.toMatch(/leftovers skipped/);
  });

  it('runs only the named migrations with --only', async () => {
    const dir = project({
      'src/Post.tsx': POST,
      'package.json': JSON.stringify({
        dependencies: { '@codecademy/gamut': '^73.0.0' },
      }),
    });
    expect(
      await main([
        'scope-swap',
        dir,
        '--force',
        '--only=package-json',
        '--target=^0.0.1',
      ])
    ).toBe(0);
    expect(read(dir, 'src/Post.tsx')).toBe(POST);
    expect(read(dir, 'package.json')).toContain('"@skillsoft/gamut"');
  });

  it('reports a migration skipped by its skipReason', async () => {
    const dir = project({
      'eslint.config.js': 'export default [];\n',
      'src/Post.tsx': POST,
    });
    expect(await main(['scope-swap', dir, '--force'])).toBe(0);
    expect(output()).toMatch(/\[eslint-comments\] skipped: found flat ESLint/);
  });

  it('keeps build output and caches out of the source runner', async () => {
    const dir = project({
      'src/Post.tsx': POST,
      /* Minified bundles don't parse, so the runner must never be given them. */
      '.next/static/chunks/app.js': "const x = 'gray-900' {{ not js\n",
      'dist/index.js': "const y = 'gray-900' {{ not js\n",
      'coverage/lcov-report/x.js': "const z = 'gray-900' {{ not js\n",
    });
    expect(await main(['color-roles', dir, '--force'])).toBe(0);
    expect(output()).not.toMatch(/\.next|\/dist\/|coverage/);

    const files: string[] = mockRun.mock.calls[0][1];
    expect(files.map((f) => path.relative(dir, f))).toEqual(['src/Post.tsx']);
  });

  it('skips generated files, which the runner never reads', async () => {
    const dir = project({
      'src/Post.tsx': POST,
      /* wrangler types: Babel rejects this block, and it matches the pre-filter on 'text'. */
      'worker-configuration.d.ts':
        "declare module 'x' {\n  let _E: number;\n  export { _E as E };\n}\nget(type: 'text'): void;\n",
    });
    expect(await main(['color-roles', dir, '--force'])).toBe(0);
    expect(output()).not.toMatch(/worker-configuration/);
    const files: string[] = mockRun.mock.calls[0][1];
    expect(files.map((f) => path.relative(dir, f))).toEqual(['src/Post.tsx']);
  });

  it('skips build folders only below the target, so a checkout under /tmp still runs', async () => {
    /* `tmp` and `build` are on the skip list, and here they're above the target. */
    const parent = project({});
    const dir = path.join(parent, 'tmp', 'build', 'app');
    fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'src/Post.tsx'), POST);

    expect(await main(['color-roles', dir, '--force'])).toBe(0);
    const files: string[] = mockRun.mock.calls[0][1];
    expect(files.map((f) => path.relative(dir, f))).toEqual(['src/Post.tsx']);
  });

  it('warns about tsconfig lib only where gamut is imported', async () => {
    const dir = project({
      'src/Post.tsx': POST,
      'tsconfig.json': JSON.stringify({ compilerOptions: { lib: ['es2020'] } }),
      'worker/src/index.ts': 'export const n = 1;\n',
      'worker/tsconfig.json': JSON.stringify({
        compilerOptions: { lib: ['esnext'] },
      }),
    });
    expect(await main(['scope-swap', dir, '--force'])).toBe(0);
    expect(output()).toMatch(/\[tsconfig-dom\][^\n]*\n\s+\S*\/tsconfig\.json/);
    expect(output()).not.toMatch(/worker\/tsconfig\.json/);
  });

  it('returns 1 when the source runner reports errors', async () => {
    mockRun.mockResolvedValueOnce({ error: 1 });
    const dir = project({ 'src/Post.tsx': POST });
    expect(await main(['scope-swap', dir, '--force'])).toBe(1);
  });
});

describe('parseArgs', () => {
  it('reads a preset, paths, and flags', () => {
    expect(
      parseArgs(['scope-swap', 'a', '--dry', '--only=scope-rename'])
    ).toEqual(
      expect.objectContaining({
        preset: 'scope-swap',
        paths: [path.resolve('a')],
        dry: true,
        force: false,
        only: 'scope-rename',
      })
    );
  });

  it('rejects unknown flags', () => {
    expect(() => parseArgs(['scope-swap', 'a', '--drry'])).toThrow(/--drry/);
  });
});

describe('main: --target', () => {
  const PACKAGE = JSON.stringify({
    dependencies: { '@codecademy/gamut': '^73.0.0' },
  });

  it('reads the version from --target', () => {
    expect(
      parseArgs([
        'scope-swap',
        'a',
        '--target=commit:2141c94e20ffb9ecf7bb4e3a6aabf1be3b281c69',
      ])
    ).toEqual(
      expect.objectContaining({
        target: 'commit:2141c94e20ffb9ecf7bb4e3a6aabf1be3b281c69',
      })
    );
  });

  it('refuses a real run that adds packages without a --target', async () => {
    const dir = project({ 'package.json': PACKAGE });
    expect(await main(['scope-swap', dir, '--force'])).toBe(1);
    expect(errors.join('\n')).toMatch(/no --target was given/);
    expect(read(dir, 'package.json')).toBe(PACKAGE);
  });

  it('does not ask for a target from a preset that adds no packages', async () => {
    const dir = project({ 'package.json': PACKAGE });
    expect(await main(['size-and-alignment', dir, '--force'])).toBe(0);
    expect(errors.join('\n')).not.toMatch(/no --target was given/);
  });

  it('shows the default pin on a dry run without a --target', async () => {
    const dir = project({ 'package.json': PACKAGE });
    expect(await main(['scope-swap', dir, '--dry'])).toBe(0);
    expect(output()).toMatch(/Dry run: new packages are shown/);
    expect(read(dir, 'package.json')).toBe(PACKAGE);
  });

  it('pins new packages to a pkg.pr.new preview with commit:<sha>', async () => {
    const dir = project({ 'package.json': PACKAGE });
    expect(
      await main([
        'scope-swap',
        dir,
        '--force',
        '--only=package-json',
        '--target=commit:2141c94e20ffb9ecf7bb4e3a6aabf1be3b281c69',
      ])
    ).toBe(0);
    expect(read(dir, 'package.json')).toContain(
      '"@skillsoft/gamut": "https://pkg.pr.new/Codecademy/skillsoft-gamut/@skillsoft/gamut@2141c94e20ffb9ecf7bb4e3a6aabf1be3b281c69"'
    );
  });

  it('pins new packages to the range it is given', async () => {
    const dir = project({ 'package.json': PACKAGE });
    expect(
      await main([
        'scope-swap',
        dir,
        '--force',
        '--only=package-json',
        '--target=0.0.2',
      ])
    ).toBe(0);
    expect(read(dir, 'package.json')).toContain('"@skillsoft/gamut": "0.0.2"');
  });
});

describe('main: a single file as the target', () => {
  it('hands the one file to the runner', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cli-file-root-'));
    const file = path.join(dir, 'Box.tsx');
    fs.writeFileSync(file, 'export const x = 1;\n');
    expect(await main(['color-roles', file, '--force'])).toBe(0);
    const files: string[] = mockRun.mock.calls[0][1];
    expect(files).toEqual([file]);
  });
});
