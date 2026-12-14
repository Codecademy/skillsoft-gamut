---
'@skillsoft/gamut': minor
---

Move floating and blocking surfaces onto the depth scale.

- Popover, Coachmark, Menu, the SelectDropdown menu, Tips, Toast and the DatePicker calendar take the `medium` depth. In the Codecademy theme, `medium` has no shadow, so these lose the hard offset they had, and the pattern underlay separates them instead.
- Modal, Dialog and Flyout take the `high` depth over their scrim. The Codecademy theme's `high` has no shadow.
- A pressed CTAButton tightens to the `low-pressed` depth instead of dropping its shadow.
- TableHeader's header row is `surface-raised`, matching the body rows.
