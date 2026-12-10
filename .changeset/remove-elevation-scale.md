---
'@skillsoft/gamut-styles': minor
---

**Breaking:** the `elevation` scale is removed. Shadows come from `depth`.

- `theme.elevation` is gone. Use `theme.depth.low` and `theme.depth['low-hover']` for the shadows it held.
- `createBrandTheme` no longer takes an `elevation` factory. Remove it from your brand theme.
- `softElevation`, `offsetElevation` and the `ElevationScale`, `ElevationState`, `ElevationStateStyles` and `ElevationScaleFactory` types are removed.
