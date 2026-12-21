---
'@skillsoft/gamut': patch
---

Color follow-ups from the color roles review.

- A disabled Radio keeps its `border-default` ring on hover and focus, instead of picking up the disabled label's `action-disabled`.
- A disabled selection Tag keeps its chip: the label and its dismiss X sit on the `action-disabled` fill, with the X drawn as a knockout.
- The checker pattern is drawn in `text-default` on the Codecademy theme.
- Checkbox hover no longer jumps in thickness or color: the 2px ring is always present and only its color transitions.
- The checkbox checkmark draws over the same duration as the box fill, so it no longer pops in on check.
- The text highlight underline is `surface-warning`, not `action-primary`.
