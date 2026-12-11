---
'@skillsoft/gamut-codemods': minor
---

Add the `elevation` preset, for the move to the `zIndexes` and `depth` scales. Run `npx @skillsoft/gamut-codemods elevation .` on code that already imports `@skillsoft/gamut`.

- Converts raw `zIndex` numbers on Gamut components to `zIndexes` tokens where the number matches a layer Gamut used: `-1`, `0` and `1` everywhere, plus each portal's old default (BodyPortal `1` → `"floating"`, Overlay, Modal and Dialog `3` → `"modal"`, SelectDropdown `2` → `"popover"`). Other numbers get a warning, as does a numeric `zIndex` in a `css()`, `styled()` or other style object.
- Replaces Card's `shadow` prop: `shadow="outline"` becomes `outline` and `shadow="none"` is dropped. `patternLeft`, `patternRight` and the `pattern` prop are dropped with a warning.
- Moves `theme.elevation['rest-shadow']` and `['hover-shadow']` to `theme.depth.low` and `theme.depth['low-hover']`, and warns about the transform keys and other uses of `theme.elevation`.
- Warns at imports of `boxShadow`, `createShadow`, `ShadowDepth`, `coreElevation`, `percipioElevation` and the `Elevation*` types, which `@skillsoft/gamut-styles` no longer exports.
