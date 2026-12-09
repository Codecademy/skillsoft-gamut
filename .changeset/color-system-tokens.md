---
'@skillsoft/gamut-styles': minor
'@skillsoft/gamut': minor
'@skillsoft/gamut-agent-tools': minor
---

Add the generated OKLCH color system.

- `@skillsoft/gamut-styles/tokens`, `/tokens/gamut.css` and `/tokens/*.tokens.json` export an OKLCH palette and 43 semantic roles in light and dark, as static CSS, DTCG JSON and TS constants. The `tokens` entry has no React or Emotion dependency.
- `gamutTheme` is the new default theme, typed by `GamutTheme`. Its color values come from `tokens.css`, which `GamutProvider` injects; pass `useTokens={false}` if the page loads `@skillsoft/gamut-styles/tokens/gamut.css` itself. The static file also works without React or Emotion.
- `GamutProvider`'s `theme` prop is optional and defaults to `gamutTheme`.
- **Breaking:** `coreTheme`, `adminTheme`, `platformTheme`, `lxStudioTheme` and `percipioTheme` are removed, with their types. Use `gamutTheme` where an app used `percipioTheme`, and the theme closest to its product for the rest, such as `codecademyTheme` for Codecademy surfaces.
- **Breaking:** the `background-current` color is renamed `surface-current`. `ColorMode` and `Background` set it to the surface an element sits on.
- `Background` picks the content mode from a build-time table on generated themes, instead of measuring contrast at runtime.
- `Alert` follows design's mapping: status tints, an icon color per variant, and the brand gradient on Feature.
- Add the `gamut-migration` agent skill. It covers every `@skillsoft/gamut-codemods` preset: `scope-swap` for the `@codecademy/gamut*` to `@skillsoft/gamut*` move, and `color-roles` for moving color names onto color roles. For each, it explains the warnings, leftovers and comments the codemod leaves, and what to do about them. It replaces the `gamut-scope-swap` skill.
