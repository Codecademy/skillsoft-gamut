---
'@skillsoft/gamut-styles': minor
---

**Breaking:** the `elevation` scale is removed. Shadows come from `depth`.

- `theme.elevation` is gone. Use `theme.depth.low` and `theme.depth['low-hover']` for the shadows it held.
- `buildTheme` no longer takes an `elevation` factory. Replace it with a `depth` factory (`softDepth` for the soft shadow, `offsetDepth` for Codecademy's hard offset), or leave it out for the default, `softDepth`.
- `softElevation`, `offsetElevation` and the `ElevationScale`, `ElevationState`, `ElevationStateStyles` and `ElevationScaleFactory` types are removed.
