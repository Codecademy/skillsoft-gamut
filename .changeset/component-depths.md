---
'@skillsoft/gamut': minor
---

Move floating and blocking surfaces onto the depth scale.

- Popover, Coachmark, Menu, the SelectDropdown menu, Tips, Toast and the DatePicker calendar take the `medium` depth. In the Codecademy theme, `medium` has no shadow, so these lose the hard offset they had. Popover (with a `pattern`), PreviewTip, Toast and the DatePicker calendar draw the checker pattern instead; Menu, the SelectDropdown menu, ToolTip and InfoTip are separated by their `border-subtle` edge alone.
- Modal, Dialog and Flyout take the `high` depth over their scrim. The Codecademy theme's `high` has no shadow; Modal and Dialog draw the checker pattern.
- A pressed CTAButton tightens to the `low-pressed` depth instead of dropping its shadow.
- TableHeader's header row is `surface-raised`, matching the body rows.
