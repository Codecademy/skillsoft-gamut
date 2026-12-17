---
'@skillsoft/gamut': minor
---

**Breaking:** the `SelectDropdown` menu portals to `document.body`, so it shows over modals, flyouts and sticky headers instead of being clipped by them.

- The menu keeps the select's color mode and text direction.
- `zIndex` sets the menu's layer. `popover` is the default and the floor: a lower value, which used to lift the menu over sibling fields, would now open it behind the Modal or Flyout the select sits in.
- The menu no longer renders inside the select's container. CSS that targets the menu through a container selector, such as `.my-form .react-select__option`, and styles the menu inherited from a wrapper stop applying. In tests, query the listbox and options with `screen` instead of `within(container)`.
