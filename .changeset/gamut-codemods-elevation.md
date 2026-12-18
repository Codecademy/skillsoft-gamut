---
'@skillsoft/gamut-codemods': minor
---

Add the `elevation` preset, for the move to the `zIndexes` and `depth` scales. Run `npx @skillsoft/gamut-codemods elevation .` on code that already imports `@skillsoft/gamut`.

- Converts raw `zIndex` numbers on Gamut components to `zIndexes` tokens where the number matches a layer Gamut used: `-1` and `0` everywhere, plus each portal's old default (BodyPortal `1` → `"floating"`, Overlay, Modal and Dialog `3` → `"modal"`). SelectDropdown drops a numeric `zIndex` of 600 or less, since its menu's lowest layer is `popover`, and warns for anything but the old default `2`. The checklist covers the menu's move to `document.body`. Other numbers get a warning, and so does a numeric `zIndex` in a `css()`, `styled()` or other style object. That includes `1`: `"foreground"` is 100, so converting it alone would lift it above the raw numbers it stacks with.
- Replaces Card's `shadow` prop: `shadow="outline"` becomes `outline`, `shadow="none"` and `shadow={false}` are dropped, and any other expression becomes `outline={expr === 'outline'}` with a warning. `patternLeft`, `patternRight` and the `pattern` prop are dropped with a warning, and a pattern declared or imported only for `pattern` is removed with its unused imports.
- Moves `theme.elevation['rest-shadow']` and `['hover-shadow']` to `theme.depth.low` and `theme.depth['low-hover']`, and warns about the transform keys and other uses of `theme.elevation`.
- Warns at imports of `boxShadow`, `createShadow`, `ShadowDepth`, `coreElevation`, `percipioElevation` and the `Elevation*` types, which `@skillsoft/gamut-styles` no longer exports.
