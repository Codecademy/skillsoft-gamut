---
'@skillsoft/eslint-plugin-gamut': minor
'@skillsoft/gamut': minor
'@skillsoft/gamut-agent-tools': minor
'@skillsoft/gamut-styles': minor
'@skillsoft/variance': minor
---

Add the `zIndexes` scale: `underlay` (-100), `base` (0), `foreground` (100), `floating` (200), `appBar` (300), `flyout` (400), `modal` (500), `popover` (600) and `topmost` (700). The `zIndex` prop takes token names (`zIndex="modal"`), and token names resolve to their numbers, so they don't depend on `GamutProvider`'s global styles.

**Breaking:** Gamut's layers move onto the scale, so their numbers change.

| Layer                                                                                                                                                                             | Before | After              |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------------------ |
| `elements.headerZ`                                                                                                                                                                | 15     | 300 (`appBar`)     |
| `BodyPortal` default                                                                                                                                                              | 1      | 200 (`floating`)   |
| `Overlay` default (`Modal`, `Dialog`)                                                                                                                                             | 3      | 500 (`modal`)      |
| `Toaster`                                                                                                                                                                         | 4      | 700 (`topmost`)    |
| `SelectDropdown` menu default                                                                                                                                                     | 2      | 600 (`popover`)    |
| In-flow layers: `Box` `context`, the `Text` highlight, `Menu` items, `PatternBackdrop`, the inline tip default, the `DatePicker` calendar, `DataList` `EmptyRows`, `Tabs` buttons | 1      | 100 (`foreground`) |

To migrate:

- Move your own layers onto the scale instead of raw numbers, so they keep their place: a sticky nav at `zIndex="appBar"`, a custom drawer at `"flyout"`, a custom modal at `"modal"`.
- A layer that was tuned against the old numbers, such as a drawer at `20` meant to clear the header at `15`, now sits under the header (300) and Gamut's overlays.
- Gamut's in-flow layers are at 100, so a page-level sticky header or overlay of your own between 2 and 99 can be covered by them. Raise it onto the scale, or wrap the Gamut content in `isolation="isolate"` so its layers stay local.

Also:

- New `isolation` prop to scope a stacking context.
- New `no-raw-z-index` lint rule, a warning in `configs.recommended`, that suggests token names over raw numbers.
- Variance scales can set `allowRawValue` to accept raw values alongside their tokens, as `zIndex` and `boxShadow` do.
