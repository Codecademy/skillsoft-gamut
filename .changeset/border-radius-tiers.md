---
'@skillsoft/gamut-styles': minor
'@skillsoft/gamut': minor
---

Border radius follows the size of the element. The tokens keep their names, and their values and the components that use them change.

- **Breaking:** the token values are `none` 0, `sm` 4px, `md` 8px, `lg` 16px, `xl` 24px and `full` 999px. They were 0, 2, 4, 8, 16 and 999px. Components that set a radius with a token pick the tier for their size: `sm` for small controls, `md` for buttons, inputs and tooltips, `lg` for cards, menus, popovers and toasts, and `xl` for modals, the video player and the DatePicker calendar. Pills and circles use `full`.
- Drawer's content box is `none`, since it pushes the page. Flyout's panel uses `xl` on its inner corners.
- Hardcoded radii in Checkbox and Markdown inline code use the tokens.
- Focus rings on Button, Anchor, Menu items and the tip targets are the element's own outline, so they follow the element's radius.
- **Breaking:** Tag's default shape is `sm` and its large size is `md`. Read-only tags round like the other tags instead of staying square.
- A TextArea bug is fixed: its border radius was written as a quoted string, which browsers ignored.
