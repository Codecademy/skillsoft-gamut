---
'@skillsoft/gamut': patch
---

`InteractiveSelectors.DISABLED` and `SHADOW_DISABLED` now match only the element itself. Their first branch was missing `&`, so on an element that wraps form controls, the disabled styles also applied to any descendant with a `disabled` attribute. `FOCUS_VISIBLE` also drops a stray leading space. Gamut's buttons look the same.
