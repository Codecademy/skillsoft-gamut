---
'@skillsoft/eslint-plugin-gamut': minor
---

New `no-raw-box-shadow` rule, a warning in `configs.recommended`. It flags a raw `boxShadow` in JSX props and style objects and suggests a depth name instead (`low`, `low-hover`, `low-pressed`, `medium` or `high`). It allows `none` and the other CSS keywords, expressions like `theme.depth.low`, and rings with only spread, like `0 0 0 1px currentColor`.
