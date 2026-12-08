/*
 * Color system → the checked-in generated files (src/tokens/generated/):
 * Theme → DTCG token files → tokens.css (via Style Dictionary) + TS constants.
 *
 * The build script writes these into the source tree; the color system test
 * writes them into a temp directory and compares, so drift in any generator
 * (a role, a gradient, the CSS formatting) fails CI, not just a hand edit.
 */
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

import StyleDictionary from 'style-dictionary';
import { fileHeader, formattedVariables } from 'style-dictionary/utils';

import { THEME_INPUTS, DEFAULT_THEME_INPUT } from './themes';
import {
  EXTENSION,
  gradientCssVars,
  toDtcgMode,
  toDtcgPalette,
  toTsModule,
} from './emit';
import { validateMigration } from './migration';
import type { Mode } from './roles';
import { MODES } from './roles';
import type { ColorSystem } from './system';
import { createColorSystem } from './system';
import { validate } from './validate';

/* Cascade layer order: Panda's default, which is Chakra's plus `utilities`. */
const LAYERS = ['reset', 'base', 'tokens', 'recipes', 'utilities'];

const SELECTORS: Record<Mode, string> = {
  light: ':root, [data-color-mode="light"]',
  dark: '[data-color-mode="dark"]',
};

/*
 * css/variables, plus a `--gradient-<role>` line for any role carrying a
 * gradient in its $extensions. DTCG's gradient type can't describe the
 * theme's stacked circles, so the CSS is precomputed by the emitter.
 *
 * Mode blocks also get:
 * - `color-scheme`, so native controls and scrollbars follow the mode;
 * - `color: var(--color-text-default)`, because `color` inherits as a computed
 *   value — without it, text under a nested `[data-color-mode]` keeps the
 *   parent mode's color (ColorMode sets it on its wrapper for the same reason);
 * - a default `--color-surface-current`, which ColorMode sets at runtime
 *   and a CSS-only subtree needs from somewhere.
 */
StyleDictionary.registerFormat({
  name: 'css/gamut-variables',
  format: async ({ dictionary, options, file }) => {
    const header = await fileHeader({ file });
    const vars = formattedVariables({
      format: 'css',
      dictionary,
      outputReferences: options.outputReferences,
      usesDtcg: true,
    });
    const gradients = dictionary.allTokens
      .filter((t) => t.$extensions?.[EXTENSION]?.gradient)
      .map(
        (t) =>
          `  --gradient-${t.path.join('-')}: ${
            t.$extensions[EXTENSION].gradient.cssVars
          };`
      );
    const { mode } = options as { mode?: Mode };
    const modeLines = mode
      ? [
          `  color-scheme: ${mode};`,
          '  color: var(--color-text-default);',
          '  --color-surface-current: var(--color-surface-default);',
        ]
      : [];
    return `${header}${options.selector} {\n${[
      ...modeLines,
      vars,
      ...gradients,
    ].join('\n')}\n}\n`;
  },
});

const cssFor = async (
  sources: string[],
  selector: string,
  only?: string,
  mode?: Mode
): Promise<string> => {
  const sd = new StyleDictionary({
    source: sources,
    usesDtcg: true,
    log: { verbosity: 'silent', warnings: 'disabled' },
    platforms: {
      css: {
        transforms: ['name/kebab', 'color/oklch'],
        prefix: 'color',
        files: [
          {
            destination: 'unused.css',
            format: 'css/gamut-variables',
            filter: only ? (t) => t.filePath.endsWith(only) : undefined,
            options: {
              selector,
              mode,
              outputReferences: true,
              showFileHeader: false,
            },
          },
        ],
      },
    },
  });
  const [{ output }] = await sd.formatPlatform('css');
  return output as string;
};

/*
 * A theme's role overrides: the roles whose palette reference differs from
 * the default theme's in this mode, and the gradients whose circles do, on
 * the element that carries both attributes (ColorMode sets them together).
 * Empty when nothing differs.
 */
const roleOverrideCss = (
  system: ColorSystem,
  base: ColorSystem,
  mode: Mode
): string => {
  const lines = [
    ...Object.entries(system.roles[mode])
      .filter(([token, v]) => v.key !== base.roles[mode][token].key)
      .map(([token, v]) => `  --color-${token}: var(--color-${v.key});`),
    ...Object.entries(system.gradients[mode])
      .map(([token, g]) => [token, gradientCssVars(g)] as const)
      .filter(
        ([token, css]) => css !== gradientCssVars(base.gradients[mode][token])
      )
      .map(([token, css]) => `  --gradient-${token}: ${css};`),
  ];
  return lines.length
    ? `[data-gamut-theme="${
        system.themeInput.name
      }"][data-color-mode="${mode}"] {\n${lines.join('\n')}\n}\n`
    : '';
};

export const buildTokens = async (outDir: string): Promise<void> => {
  const systems = THEME_INPUTS.map(createColorSystem);

  /* Every theme has to pass, or nothing is emitted. */
  const failed = systems.flatMap((s) =>
    [...validate(s), ...validateMigration(s)]
      .filter((c) => !c.pass)
      .map((c) => `  ${s.themeInput.name}: ${c.name}: ${c.worst} at ${c.at}`)
  );
  if (failed.length) {
    throw new Error(`refusing to emit; failed checks:\n${failed.join('\n')}`);
  }

  const [system, ...others] = systems;
  if (system.themeInput.name !== DEFAULT_THEME_INPUT.name) {
    throw new Error('THEME_INPUTS must start with DEFAULT_THEME_INPUT');
  }

  /* Cleared first, so a renamed or removed theme leaves nothing behind. */
  await rm(join(outDir, 'themes'), { recursive: true, force: true });
  await mkdir(join(outDir, 'themes'), { recursive: true });
  const files = {
    palette: join(outDir, 'palette.tokens.json'),
    light: join(outDir, 'light.tokens.json'),
    dark: join(outDir, 'dark.tokens.json'),
  };
  const json = (v: unknown) => `${JSON.stringify(v, null, 2)}\n`;
  await writeFile(files.palette, json(toDtcgPalette(system)));
  await writeFile(files.light, json(toDtcgMode(system, 'light')));
  await writeFile(files.dark, json(toDtcgMode(system, 'dark')));

  /*
   * Other themes: their palette, TS values and mode files (identical to the
   * default's unless the theme overrides a role).
   */
  const themePalettes: [string, string][] = [];
  for (const other of others) {
    const { name } = other.themeInput;
    const file = join(outDir, 'themes', `${name}.palette.tokens.json`);
    await writeFile(file, json(toDtcgPalette(other)));
    for (const mode of MODES) {
      await writeFile(
        join(outDir, 'themes', `${name}.${mode}.tokens.json`),
        json(toDtcgMode(other, mode))
      );
    }
    await writeFile(
      join(outDir, 'themes', `${name}.values.ts`),
      toTsModule(other)
    );
    themePalettes.push([name, file]);
  }
  await writeFile(
    join(outDir, 'themes', 'index.ts'),
    [
      '/* Generated by scripts/build-tokens.ts. Do not edit. */',
      '/* Every theme but the default, whose values are the top-level exports. */',
      ...others.map(
        ({ themeInput }) =>
          `export * as ${themeInput.name} from './${themeInput.name}.values';`
      ),
      '',
    ].join('\n')
  );

  /*
   * The default palette is on :root; each other theme's replaces it under
   * `[data-gamut-theme]`. Roles resolve their palette var() where they're declared,
   * so a `[data-gamut-theme]` element also needs `data-color-mode` to re-declare
   * them against its palette. ColorMode sets both.
   */
  const blocks = [
    await cssFor(
      [files.palette],
      `:root, [data-gamut-theme="${system.themeInput.name}"]`
    ),
    ...(await Promise.all(
      themePalettes.map(([name, file]) =>
        cssFor([file], `[data-gamut-theme="${name}"]`)
      )
    )),
    await cssFor(
      [files.palette, files.light],
      SELECTORS.light,
      'light.tokens.json',
      'light'
    ),
    await cssFor(
      [files.palette, files.dark],
      SELECTORS.dark,
      'dark.tokens.json',
      'dark'
    ),
    ...others.flatMap((other) =>
      MODES.map((mode) => roleOverrideCss(other, system, mode))
    ),
  ].filter(Boolean);
  /*
   * Every block goes in the `tokens` layer, after the whole order is declared,
   * so a reset, base styles or recipes added later (by us or by Panda) slot in
   * around it. Unlayered styles, which is everything Emotion writes, still win.
   * The statement form declares the order without emitting empty layer blocks.
   */
  const css = [
    `/* Generated by scripts/build-tokens.ts from the ${systems
      .map((s) => `"${s.themeInput.name}"`)
      .join(', ')} themes ("${
      system.themeInput.name
    }" is the default). Do not edit. */`,
    `@layer ${LAYERS.join(', ')};`,
    '',
    `@layer tokens {\n${blocks
      .join('\n')
      .trimEnd()
      .replace(/^(?=.)/gm, '  ')}\n}`,
    '',
  ].join('\n');
  await writeFile(join(outDir, 'tokens.css'), css);
  /* The same CSS as a string, so GamutProvider can inject it through Emotion. */
  await writeFile(
    join(outDir, 'tokensCss.ts'),
    `/* Generated by scripts/build-tokens.ts: tokens.css as a string. Do not edit. */\nexport const tokensCss = ${JSON.stringify(
      css
    )};\n`
  );

  await writeFile(join(outDir, 'values.ts'), toTsModule(system));
};
