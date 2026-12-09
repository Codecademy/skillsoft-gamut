---
'@skillsoft/gamut': minor
---

Sticky bars lift on scroll.

- `TableHeader` is flat at the top of its List and takes the `low` depth while rows scroll under it. In Original Codecademy, `low` has no resting shadow, so it stays flat.
- New `useScrolledUnder` hook returns `true` while the window, or the scroll container whose ref you pass, is scrolled away from its top. Use it to lift an app bar: `boxShadow={scrolledUnder ? 'low' : 'none'}`.
