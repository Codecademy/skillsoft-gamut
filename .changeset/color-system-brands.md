---
'@skillsoft/gamut-styles': minor
'@skillsoft/gamut': minor
---

Themes on the generated color system.

- Adds `codecademyTheme`, the old core theme's colors, fonts and hard-offset elevation rebuilt on the generated system. `tokens.css` carries a palette block per theme under `[data-gamut-theme]`.
- Apps that were on `coreTheme`, `adminTheme` or `platformTheme` use `codecademyTheme`, and code that passed the `theme` export to `GamutProvider` passes `codecademyTheme` to keep Codecademy's look. `platformTheme` started in dark mode and `codecademyTheme` starts light, so a platform app that should stay dark wraps its root in `<ColorMode mode="dark" bg="surface-default">`.
- **Breaking:** `tokens.css` puts its rules in `@layer tokens`, with `reset, base, tokens, recipes, utilities` declared first. Layers with the same name are one layer, so an app that declares its own `base` or `utilities` layer (Tailwind v4 does) shares it with Gamut's, and whichever declaration loads first sets the order.
- A theme can override a palette step with an exact hex, or point a role at a different step (and, optionally, a different alpha) in one mode. Overrides go through the same contrast checks as generated values.
- `ColorMode` on generated themes sets `data-color-mode` and `data-gamut-theme` instead of injecting every role variable.
- A nested `ColorMode` with `bg="surface-current"` keeps its parent's color instead of painting transparent.
- Fixes `Background` painting the flipped mode's color for an alias `bg`, such as `bg="primary"`.
- `Alert`: General uses `surface-brand-subtle`. Gradient alerts size their gradient to the alert, not the viewport. Status alerts (error, success, notice) put their status ink on the message, and a floating Alert's border takes the same ink. The CTA follows the Alert's color mode instead of always rendering dark.
- The Codecademy theme keeps its yellow as an exact hex. Its navy and beige are the generated steps, not pinned hexes.
- **Breaking:** the `backdrop` role is renamed `shadow-scrim`, and two shadow roles are added: `shadow-key` and `shadow-ambient`, the two layers every elevation shadow is drawn in. Themes' `elevation` is drawn in them: the Gamut theme gets the soft raised shadow, and the Codecademy theme keeps old core's hard offset with a transparent `shadow-ambient`.
