---
'@skillsoft/gamut': minor
---

Card and CTAButton take their shadows from the depth scale.

- An interactive Card rests at `low` and moves to `low-hover` on hover. In the Codecademy theme it also moves up and right on hover, as before.
- CTAButton rests at `low`, spreads to `low-hover` on hover, and tightens to `low-pressed` when pressed. `ctaButtonElevation` is removed.
- Neither component changes on screen: each theme's `low` and `low-hover` match the shadows these components drew before.
