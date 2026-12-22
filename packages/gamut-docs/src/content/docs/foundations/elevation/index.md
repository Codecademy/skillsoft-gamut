---
title: Elevation
description: How surfaces like Card get their shadow and lift, in both color modes.
tab: overview
---

Elevation describes how a surface like `Card` renders shadow and lift. The scale has three states: `rest`, `hover` and `hoverMirrored`. `hoverMirrored` is for a surface that casts its shadow to the right instead of the left, such as `Card`'s `patternRight` shadow. [Tokens](/foundations/elevation/tokens/) lists each state's tokens.

Every shadow is drawn in two color roles, `shadow-key` (the tight contact layer) and `shadow-ambient` (the soft falloff), so shadows follow color mode automatically. Each theme supplies its own geometry: Gamut uses a soft shadow with no lift, and Codecademy keeps a hard offset.
