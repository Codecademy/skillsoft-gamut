---
'@skillsoft/gamut-styles': minor
'@skillsoft/gamut': minor
'@skillsoft/gamut-agent-tools': minor
---

Add the generated OKLCH color system.

- `@skillsoft/gamut-styles/tokens`, `/tokens/gamut.css` and `/tokens/*.tokens.json` export an OKLCH palette and 43 semantic roles in light and dark, as static CSS, DTCG JSON and TS constants. The `tokens` entry has no React or Emotion dependency.
- `gamutTheme` is the new default theme, typed by `GamutTheme`. Its color values come from `tokens.css`, which `GamutProvider` injects; pass `useTokens={false}` if the page loads `@skillsoft/gamut-styles/tokens/gamut.css` itself. The static file also works without React or Emotion.
- `GamutProvider`'s `theme` prop is optional and defaults to `gamutTheme`.
- **Breaking:** `coreTheme`, `adminTheme`, `platformTheme`, `lxStudioTheme` and `percipioTheme` are removed, with their types. Use `gamutTheme` where an app used `percipioTheme`, and the theme closest to its product for the rest, such as `codecademyTheme` for Codecademy surfaces. `platformTheme` started in dark mode and `gamutTheme` starts light, so a platform app that should stay dark wraps its root in `<ColorMode mode="dark" bg="surface-default">`. `lxStudioBorderRadii` is removed too.
- **Breaking:** the `theme` export from `@skillsoft/gamut-styles` is `gamutTheme`; it was `coreTheme`. Code that passes it to `GamutProvider` gets the Skillsoft look, so pass `codecademyTheme` to keep Codecademy's. A theme's `name` is now `gamut` or `codecademy`, so checks against the old names (`core`, `admin`, `platform`) no longer match.
- **Breaking:** the `background-current` color is renamed `surface-current`. `ColorMode` and `Background` set it to the surface an element sits on.
- `Background` picks the content mode from a build-time table on generated themes, instead of measuring contrast at runtime.
- `Alert` follows design's mapping: status tints, an icon color per variant, and the brand gradient on Feature. The general, success and error fills were saturated blue, green and red, and are light tints now, so an Alert's content renders in light mode. Children that set their own light colors, like `color="white"`, need to move onto roles.
- Add the `gamut-migration` agent skill. It covers every `@skillsoft/gamut-codemods` preset: `scope-swap` for the `@codecademy/gamut*` to `@skillsoft/gamut*` move, and `color-roles` for moving color names onto color roles. For each, it explains the warnings, leftovers and comments the codemod leaves, and what to do about them. It replaces the `gamut-scope-swap` skill.
