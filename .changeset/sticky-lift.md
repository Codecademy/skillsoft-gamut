---
'@skillsoft/gamut': minor
---

Sticky bars lift on scroll.

- `TableHeader` is flat at the top of its List and takes the `low` depth while rows scroll under it. The Codecademy theme doesn't lift sticky bars, so it stays flat there.
- New `useScrolledUnder` hook returns `true` while the window, or the scroll container whose ref you pass, is scrolled away from its top.
- New `useStickyLift` hook returns whether the theme lifts sticky bars: `false` in the Codecademy theme, `true` elsewhere. Use both to lift an app bar: `boxShadow={scrolledUnder && stickyLift ? 'low' : 'none'}`.
