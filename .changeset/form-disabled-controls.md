---
'@skillsoft/gamut': minor
---

Declare `disabled` on `BaseInputProps` and `ButtonBaseProps` so form inputs and buttons document it, and move `label` from `BaseInputProps` to `FormGroupProps`, its only consumer. `RadioGroup` now passes `disabled` to its radios (a radio's own `disabled` still wins) instead of spreading it onto its wrapper `div`, where it had no effect
