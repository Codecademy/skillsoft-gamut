---
'@skillsoft/gamut-styles': minor
---

Add the `depth` shadow scale and point the `boxShadow` prop at it.

- `theme.depth` has a shadow for each depth: `low`, `low-hover`, `low-pressed`, `medium` and `high`, drawn in the `shadow-key` and `shadow-ambient` roles. `createBrandTheme` takes a `depth` factory, defaulting to `softDepth`.
- `boxShadow` takes a depth name, such as `boxShadow="medium"`. A raw CSS shadow, such as `boxShadow="none"`, still works as an escape hatch.
- **Breaking:** the `boxShadow()` style helper, `createShadow` and the `ShadowDepth` type are removed. Use the `boxShadow` prop with a depth instead.
