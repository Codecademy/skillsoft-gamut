---
'@skillsoft/gamut': minor
---

Card's `shadow` prop is replaced by a boolean `outline` prop, and Card no longer draws a pattern underlay.

- `shadow="outline"` becomes `outline`.
- `shadow="none"` becomes no prop.
- `shadow="patternLeft"` and `shadow="patternRight"` are removed, along with the `pattern` prop. Drop them; the card renders without the pattern.
