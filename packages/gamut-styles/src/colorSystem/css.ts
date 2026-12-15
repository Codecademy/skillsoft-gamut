/*
 * Color systems → tokens.css, as a string. The only path that produces the CSS,
 * so the build script, the drift test, and `validate:tokens` all compare
 * against the same output.
 *
 * Style Dictionary reads its sources from files, so the DTCG token files are
 * written to a throwaway directory for the duration of the call.
 */
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import StyleDictionary from 'style-dictionary';
import { fileHeader, formattedVariables } from 'style-dictionary/utils';

import { EXTENSION, gradientCssVars, toDtcgMode, toDtcgPalette } from './emit';
import type { Mode } from './roles';
import { MODES } from './roles';
import type { ColorSystem } from './system';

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

/* Where a non-default theme's files go, relative to the generated folder. */
export const themeFilePrefix = (system: ColorSystem) =>
  `themes/${system.themeInput.name}.`;

/*
 * Every theme's DTCG token files, keyed by path relative to the generated
 * folder: the default theme's (the first) at the top level, the others' under
 * `themes/`. A theme's mode files match the default's unless it overrides a
 * role.
 */
export const dtcgSources = (systems: ColorSystem[]): Record<string, string> => {
  const json = (v: unknown) => `${JSON.stringify(v, null, 2)}\n`;
  const filesOf = (system: ColorSystem, prefix: string) => ({
    [`${prefix}palette.tokens.json`]: json(toDtcgPalette(system)),
    ...Object.fromEntries(
      MODES.map((mode) => [
        `${prefix}${mode}.tokens.json`,
        json(toDtcgMode(system, mode)),
      ])
    ),
  });
  const [system, ...others] = systems;
  return Object.assign(
    filesOf(system, ''),
    ...others.map((other) => filesOf(other, themeFilePrefix(other)))
  );
};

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

/*
 * The full contents of tokens.css for every theme, the default first. Pure
 * apart from a temp dir.
 */
export const generateTokensCss = async (
  systems: ColorSystem[]
): Promise<string> => {
  const [system, ...others] = systems;
  const dir = await mkdtemp(join(tmpdir(), 'gamut-css-'));
  try {
    await mkdir(join(dir, 'themes'));
    await Promise.all(
      Object.entries(dtcgSources(systems)).map(([name, content]) =>
        writeFile(join(dir, name), content)
      )
    );
    const file = (name: string) => join(dir, name);

    /*
     * The default palette is on :root; each other theme's replaces it under
     * `[data-gamut-theme]`. Roles resolve their palette var() where they're
     * declared, so a `[data-gamut-theme]` element also needs `data-color-mode`
     * to re-declare them against its palette. ColorMode sets both.
     */
    const blocks = [
      await cssFor(
        [file('palette.tokens.json')],
        `:root, [data-gamut-theme="${system.themeInput.name}"]`
      ),
      ...(await Promise.all(
        others.map((other) =>
          cssFor(
            [file(`${themeFilePrefix(other)}palette.tokens.json`)],
            `[data-gamut-theme="${other.themeInput.name}"]`
          )
        )
      )),
      await cssFor(
        [file('palette.tokens.json'), file('light.tokens.json')],
        SELECTORS.light,
        'light.tokens.json',
        'light'
      ),
      await cssFor(
        [file('palette.tokens.json'), file('dark.tokens.json')],
        SELECTORS.dark,
        'dark.tokens.json',
        'dark'
      ),
      ...others.flatMap((other) =>
        MODES.map((mode) => roleOverrideCss(other, system, mode))
      ),
    ].filter(Boolean);

    /*
     * Every block goes in the `tokens` layer, after the whole order is
     * declared, so a reset, base styles or recipes added later (by us or by
     * Panda) slot in around it. Unlayered styles, which is everything Emotion
     * writes, still win. The statement form declares the order without
     * emitting empty layer blocks.
     */
    return [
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
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
};
