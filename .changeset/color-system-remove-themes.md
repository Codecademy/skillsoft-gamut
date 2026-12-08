---
'@skillsoft/gamut-styles': minor
---

**Breaking:** remove the `adminTheme`, `platformTheme` and `lxStudioTheme` exports, along with their brands in `@skillsoft/gamut-system` and their generated files under `tokens/generated`. Apps that used one of them should move to the brand theme closest to its product, such as `codecademyTheme` for Codecademy admin and platform surfaces, or `gamutTheme`. Their colors change with the theme.
