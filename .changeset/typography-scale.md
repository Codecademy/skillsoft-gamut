---
'@skillsoft/gamut-styles': minor
'@skillsoft/gamut': minor
'@skillsoft/gamut-codemods': minor
---

The type scale is on common ratios, with a 12px step and mobile sizes for the two largest headings.

- **Breaking:** four font-size keys are renumbered. `22` is `24`, `26` is `28`, `44` is `46`, and `64` is `62`. Any `fontSize` prop, responsive value or `theme.fontSize` lookup that uses the old keys has to move. The `typography-scale` preset in `@skillsoft/gamut-codemods` rewrites `fontSize` props on Gamut components and warns about the rest.
- `fontSize` gains a `12` step. Heading and body text stay the same size at 14, 16, 18 and 20. Title XL and XXL are 46 and 62 on desktop.
- Below the `sm` breakpoint (768px), `title-xxl` (`h1`) is 50px and `title-xl` (`h2`) is 42px. Those sizes are responsive values, so `fontSize` also takes `50` and `42`.
- The `p-xsmall` text variant is 12px.
