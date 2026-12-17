---
title: Motion
description: Gamut's timing scale and the components that animate content.
tab: overview
---

Motion in Gamut comes from one timing scale and three animation components. [Usage](/foundations/motion/usage/) shows when to use each component.

## Timing scale

`@skillsoft/gamut-styles` exports the scale twice: `timing` as CSS durations, such as `'150ms'`, and `timingValues` as numbers of milliseconds, for JavaScript animation libraries. It has four steps, from `fast` to `slow`. [Tokens](/foundations/motion/tokens/) lists each step's duration.

Use a step from the scale instead of a one-off duration, so motion feels the same across components.

## Animation components

Gamut has three animation components, all built on [Framer Motion](https://motion.dev). Each one wraps the content it animates, not the control that triggers it, and each takes its durations from the timing scale.

- `ExpandInCollapseOut` animates a region's height open and closed when it mounts and unmounts.
- `FadeInSlideOut` fades content in when it mounts, and fades, slides and collapses it when it unmounts.
- `Rotation` rotates its children when its `rotated` prop changes.
