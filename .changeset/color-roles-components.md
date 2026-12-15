---
'@skillsoft/gamut': minor
---

Components use the color system's roles, following design's component map.

- **Breaking:** every color name a component uses is a role (`surface-raised`, `text-subtle`, `action-primary`, `state-hover`, …). Code that passes old names (`background`, `primary`, `navy`, `text-disabled`) to gamut props has to move; the `color-roles` codemod in `@skillsoft/gamut-codemods` does most of it.
- Buttons map onto the action families: `secondary` is `action-neutral`, `interface` merges into primary, labels on fills are `text-inverse`, every variant takes the `action-primary` focus ring, and StrokeButton and TextButton hover and press with veils.
- Fields are `surface-raised` with a `border-default` edge; field hover is `border-strong`, so blue only means focus. Floating surfaces (menus, popovers, tooltips, toasts, the SelectDropdown menu) are `surface-raised` with a `border-subtle` hairline and the theme's raised shadow. A checked Radio is `action-primary`.
- **Breaking:** Card's `variant` is `default` or `brand`. `white`, `beige` and `navy` become `default` (`surface-raised`); `yellow` and `hyper` become `brand`, the featured card on the brand gradient. Every card has a `border-subtle` hairline. An interactive card has the raised shadow at rest, and the `state-hover` veil with the raised-hover shadow on hover; its border no longer changes. A card that isn't interactive has no shadow. `navy` and `hyper` cards were dark and now follow the page, so they render light; wrap one in `<ColorMode mode="dark" bg="surface-default">` to keep it dark. The `color-roles` codemod renames the variants and comments each `navy` and `hyper` card.
- CTAButton's shadow comes from the theme's elevation: the soft raised shadow on the Gamut theme, old core's hard offset on the Codecademy theme.
- Modal and Flyout's scrim is `shadow-scrim`, and Flyout's panel has a `border-subtle` inner edge.
- **Breaking:** ProgressBar's `variant` prop is removed. Every bar is a `text-default` bar on a sunken track, so `blue` and `yellow` had nothing left to change. The `color-roles` codemod deletes the prop and comments each `blue` bar, which sat on a navy track.
- **Breaking:** block Tabs follow the page's mode instead of forcing dark, so they render light on a light page. Wrap them in `<ColorMode mode="dark" bg="surface-default">` where they should stay dark; the `color-roles` codemod comments each one.
- `Tag`: navigation and suggestion tags have no fill of their own, so they sit on the surface they're on. Disabled tags drop the `action-disabled` fill and take the disabled ink, keeping their edge.
- Every input-like control fills with `surface-raised`, an unchecked Checkbox included. Placeholders are `text-subtle`, an error is a 2px `text-error` outline at rest, and an edited field keeps its `border-default` outline. A disabled field drops to `surface-sunken` and draws its outline, value and chevron in `action-disabled`, like its label; an enabled chevron is `text-default`. A disabled DatePicker field now looks disabled, and its error ring draws. FormGroup descriptions are `text-subtle`.
- The checker pattern behind Modal, Toast, PreviewTip and the DatePicker calendar is drawn only on the Codecademy theme, in `border-subtle`.
- Smaller fixes from design's map: link hover is `action-primary-hover`, link focus rings are `action-primary`, the Breadcrumbs separator is `text-subtle`, List row hover is a veil over the row's fill, focus is a ring without a fill, and Shimmer is a `surface-sunken` base with a `surface-raised` sweep.
