---
'@skillsoft/gamut-styles': minor
'@skillsoft/gamut': minor
'@skillsoft/gamut-agent-tools': minor
'@skillsoft/variance': patch
---

Add `@skillsoft/gamut-system`, for teams building their own theme on gamut, and give every theme its own `tokens.css`.

- `@skillsoft/gamut-system` is new, and build-time only: it is a workspace package and is not published to npm, so consume it from the repo. `defineTheme({ name, hues })` types a theme, and `gamut-system build <theme file>` writes its `values.ts`, `tokens.css` and DTCG JSON, refusing a theme that fails a contrast check. `--watch` regenerates when the theme file changes; `--check` fails CI when the files are out of date. The generator, the role table, the checks and gamut's own themes moved here from `@skillsoft/gamut-styles`.
- `buildTheme`, `ThemeBase` and `ThemeValues` are exported from `@skillsoft/gamut-styles`. `buildTheme(values, base)` turns a generated `values.ts` into a theme with the same type as gamut's own, so system props and styling functions stay typed against it.
- Each theme now carries only its own colors. `GamutProvider` injects that theme's CSS, which puts its palette and its initial mode on `:root`, so a page starts in the right theme and mode without attributes on `<html>`. A theme's role overrides apply under a bare `data-color-mode` too.
- **Breaking:** the generated files moved to one folder per theme. Import `@skillsoft/gamut-styles/tokens/<theme>.css` for a theme's CSS (`tokens/gamut.css` is the default theme's) and `@skillsoft/gamut-styles/tokens/<theme>/{palette,light,dark}.tokens.json` for its DTCG files. `tokens/themes/*` is gone, and `colorThemes` in `@skillsoft/gamut-styles/tokens` now includes the default theme.
- **Breaking:** `initialMode` moved from `buildTheme`'s second argument to the theme (`defineTheme({ initialMode: 'dark' })`), because the theme's CSS has to know it. `ThemeBase` now requires gamut's font family and font weight keys.
- The DTCG mode files include each theme's role overrides. They had the default roles for every theme.
- **Breaking:** `lxStudioColors` and `lxStudioPalette` are removed from `@skillsoft/gamut-styles`.
- **Breaking:** `gamut plugin install` and `update` no longer take `--theme` or `--force`, and `@skillsoft/gamut-agent-tools` no longer ships its `DESIGN.*.md` files, which described the old color palettes. `--theme` fails with an error. A `DESIGN.md` an app already copied stays until it's deleted, and the `gamut-review` skill no longer looks for one.
- `createTheme` in `@skillsoft/variance` types a theme's colors as `var(--color-*)`, the variables it emits. They were typed as `var(--colors-*)`.
