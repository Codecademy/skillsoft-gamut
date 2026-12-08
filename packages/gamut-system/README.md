# @skillsoft/gamut-system

Builds a gamut color theme from a few hues. Give it a primary color, and optionally the other seven slots, and it writes the theme's palette, light and dark roles, `tokens.css`, DTCG JSON for Figma, and a typed `values.ts` for `buildTheme` in `@skillsoft/gamut-styles`. It refuses a theme that fails a contrast check and names the check.

It runs at build time only. It is a workspace package and is not published to npm, so consume it from the repo; nothing in it reaches the browser. Apps on gamut's own themes don't need it.

The package is also where gamut's color system lives: the generator, the roles, the checks, and gamut's own five themes, which `@skillsoft/gamut-styles` builds its themes from.

## Build a theme

```sh
yarn add -D @skillsoft/gamut-system
```

Write the theme. Only `name` and `hues.primary` are required:

```ts
// src/theme/acme.theme.ts
import { defineTheme } from '@skillsoft/gamut-system';

export default defineTheme({
  name: 'acme',
  hues: { primary: '#0A5CFF', accent: '#FFB000' },
});
```

Generate its files:

```sh
gamut-system build src/theme/acme.theme.ts
```

That writes `src/theme/acme/`:

| File                                                           | What it is                                                                                                     |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `values.ts`                                                    | The palette, roles, content modes and the theme's CSS as typed constants. `buildTheme` takes this module |
| `tokens.css`                                                   | `--color-*` and `--gradient-*` custom properties for this theme only, starting on `:root` in its initial mode  |
| `palette.tokens.json`, `light.tokens.json`, `dark.tokens.json` | DTCG 2025.10 for Figma and other tools. Each color is OKLCH with its hex alongside                             |

Check the files in, like any generated source. Then build the theme from them:

```tsx
// src/theme/index.ts
import {
  buildTheme,
  fontWeightMediumTitle,
  percipioFontFamily,
  softElevation,
} from '@skillsoft/gamut-styles';

import * as values from './acme/values';

export const acmeTheme = buildTheme(values, {
  name: 'acme',
  fontFamily: percipioFontFamily,
  fontWeight: fontWeightMediumTitle,
  elevation: softElevation,
});
```

```tsx
<GamutProvider theme={acmeTheme}>
  <App />
</GamutProvider>
```

`GamutProvider` injects the theme's CSS, so the app loads nothing else. A page without React loads `acme/tokens.css` instead.

## Keep it current

```sh
gamut-system build src/theme/acme.theme.ts --watch   # regenerates when the theme file, or a file next to it, changes
gamut-system build src/theme/acme.theme.ts --check   # writes nothing; exits 1 if acme/ is out of date
```

Run `--watch` next to your dev server; it only rewrites files whose contents changed, so the dev server reloads once per real change. Run `--check` in CI. `--out <dir>` puts the files somewhere other than a folder named after the theme.

## Types

Every theme has the same palette keys and the same 45 roles, so a theme from `buildTheme` has the same type as gamut's own themes. System props, `css()`, `variant()` and `states()` stay typed against it. Declare the Emotion theme once, as for any gamut app:

```ts
// emotion.d.ts
import '@emotion/react';
import type { GamutTheme } from '@skillsoft/gamut-styles';

declare module '@emotion/react' {
  export interface Theme extends GamutTheme {}
}
```

`<Box bg="surface-raised" />` then compiles and `<Box bg="surface-raisd" />` doesn't. The theme file is typed too: `defineTheme` rejects a slot, role or palette rung that doesn't exist.

## What a theme can set

| Field         | What it does                                                                                                                                                                |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `name`        | Becomes `data-gamut-theme` and the output folder's name. Letters, digits and `_`, starting with a letter                                                                          |
| `hues`        | A hue in degrees or a color to take the hue from, per slot: `primary` (required), `neutral-light`, `neutral-dark`, `accent`, `accent-alt`, `danger`, `warning`, `success`   |
| `initialMode` | `'light'` (default) or `'dark'`: the mode `tokens.css` puts on `:root` and the theme starts in                                                                              |
| `overrides`   | Exact colors the generator wouldn't produce: a pinned palette rung, a role pointed at another palette color in one mode, or a gradient moved to another slot. Still checked |

Only a color's hue is kept. `#0A5CFF` means "this blue's hue"; every grade's lightness is fixed, so contrast between grades is the same for every theme. To keep an exact color, pin it with `overrides.palette`.

Slots a theme leaves out are filled in: missing neutrals from the primary's hue, and missing status and accent slots from gamut's defaults. `createColorSystem(theme).themeInput.derived` says where each came from.

To start from one of gamut's themes, spread it:

```ts
import { defineTheme, gamutThemeInput } from '@skillsoft/gamut-system';

export default defineTheme({
  ...gamutThemeInput,
  name: 'acme',
  hues: { ...gamutThemeInput.hues, primary: '#0A5CFF' },
});
```

## When a theme is refused

The build checks every text role against 4.5:1 and every border and icon role against 3:1 on the surfaces each is meant for, checks hover and selection veils on what they produce over each surface, keeps the three status colors apart, and checks 204 text and icon pairings inside 25 real components. It runs every check again on its own `tokens.css` read back, so what ships is what was checked.

A failure names the check, its worst value and where:

```
refusing to generate "acme"; failed checks:
  text-inverse ≥ 4.5:1: 1.04 at light: action-primary
  action-primary ≥ 3:1: 1.04 at light: surface-sunken
```

That theme pinned `primary-800` to a near-white, so the primary button lost its contrast.

Pick another hue, or pin the color with an override, and build again. Color-blindness separation is reported, not enforced.

## The API

The CLI is a thin layer over these, for build scripts that generate several themes:

| Export                                                                                      | What it does                                                                |
| ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `defineTheme(theme)`                                                                        | Types a theme and returns it                                                |
| `generateTheme(theme)`                                                                      | Checks the theme and returns its files as strings; throws `ThemeCheckError` |
| `writeTheme(theme, dir)`                                                                    | Writes the files that changed; returns their paths                          |
| `staleFiles(theme, dir)`                                                                    | The files in `dir` that are missing or out of date                          |
| `createColorSystem(theme)`, `validate(system)`                                              | The generator and its checks, for tooling that wants the numbers            |
| `gamutThemeInput`, `codecademyThemeInput` | gamut's own themes                                                          |

`@skillsoft/gamut-styles`' `build:tokens` script uses `writeTheme` for gamut's five themes.

## How the generator works

```
themes/gamut.ts         one hue per slot (or just `primary`)
  → themeInput.ts           fills missing slots, reports the white-label tier
  → ramp.ts                 11 grades per slot: fixed L, chroma as % of gamut
  → roles.ts                45 roles, light + dark, named by slot not hue
  → system.ts               resolved system, overrides applied
  → contentModes.ts         which mode's content goes on each color
  → validate.ts / probe.ts  contrast guarantees, veil floors, status trio
  → migration.ts            design's old → new map and component slots, checked per theme
  → emit.ts                 DTCG 2025.10 JSON + values.ts
  → generate.ts             Style Dictionary → tokens.css, read back and checked again
```

`src/__tests__/generator.test.ts` holds the rules: every grade's lightness, chroma inside sRGB, the separation guarantee at every hue, one role mapping for every theme, and every check passing for gamut's themes and for a primary at every 5° of hue.

After changing the generator, regenerate gamut's themes and review the diff:

```sh
npx nx test gamut-system
yarn workspace @skillsoft/gamut-styles build:tokens      # rewrites src/tokens/generated
yarn workspace @skillsoft/gamut-styles validate:tokens   # full report for gamut's themes
```

## Naming

- Primitives: `--color-palette-<slot>-<grade>`, for example `--color-palette-primary-800`. Not for components; use roles.
- Translucent primitives: `--color-palette-primary-600-a6` (6% alpha), `--color-black-a60`.
- Roles: `--color-<role>`, for example `--color-action-primary`.
- `white` and `black` keep their bare names (boundary tokens).

The `--color-` prefix on primitives is there because variance's `addColors` always emits `--color-<key>`. One name for both the Emotion and CSS routes beat the shorter `--palette-*`.

## Known gaps

- There's no categorical solver. `viz-1` to `viz-8` use a slot and grade order solved for Skillsoft's hues; another theme gets that order unsolved, and categorical separation isn't checked.
- The theme carries sRGB copies of the values, because `BarChart` runs polished on them and polished can't parse `oklch()`.
- `tokens.css` needs `oklch()` and `color-mix()`. The hex fallback for older browsers isn't built yet.

## Gamut's own themes

The generator lives in `src/`. Gamut's five themes are inputs in `src/themes/`, and `@skillsoft/gamut-styles` builds its themes from the output.

Each theme goes through the same steps:

```
themes/<name>.ts     hue per slot (or just `primary`)
  → themeInput.ts    fills missing slots, reports the white-label tier
  → ramp.ts          11 grades per slot: fixed lightness, chroma as a share of the gamut
  → roles.ts         the roles, light and dark, named by slot rather than hue
  → system.ts        the resolved system
  → contentModes.ts  which mode's content goes on each color (build time)
  → validate.ts      contrast guarantees, veil floors, status trio
  → migration.ts     old → new color names and component slots, checked per theme
  → emit.ts          DTCG 2025.10 JSON and the TS constants
  → generate.ts      Style Dictionary → tokens.css, then writes the files
  → probe.ts         tenant probes, report-only
```

### Commands

```sh
yarn workspace @skillsoft/gamut-styles build:tokens     # regenerate gamut's themes into src/tokens/generated/<theme>/
yarn workspace @skillsoft/gamut-styles validate:tokens  # per theme: guarantees, tokens.css round-trip, files up to date, probes
npx nx test gamut-system                                  # the generator's tests, including the --check drift check
```

`build:tokens` refuses to write a theme that fails a check, and names the check. Re-run it after any change to a theme input or to the generator, and commit the output with the change.

`validate:tokens` is run by hand. No CI job runs it on this branch; the drift check in the tests is what CI runs.

### Known gaps

- There is no design-sandbox parity check on this branch. There is no sandbox fixture, no `dump:sandbox` script and no test that holds the generator to a design sandbox commit. Themes and static had one. Restoring it needs a decision about where the fixture lives.
