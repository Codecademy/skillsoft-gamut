---
title: Design tokens
description: Color, spacing, radius, and other token values, and the keys used to access them.
sidebar:
  label: Overview
  order: 0
---

Every theme exposes the same token categories, each accessible on the Emotion theme object via its own key. The tables on these pages list the Gamut theme's values. The Codecademy theme uses the same keys with its own values. See [Themes](/foundations/design-tokens/themes/) for both themes, or use Storybook's **Theme** menu (paintbrush icon) to see live values for either theme and color mode.

- [Themes](/foundations/design-tokens/themes/) — what a theme sets, and the Gamut and Codecademy themes.
- [Color](/foundations/color/tokens/) — `colors`: every color role in light and dark mode.
- [Typography](/foundations/typography/tokens/) — `fontFamily`, `fontSize`, `fontWeight`, and `lineHeight`.
- [Space](/foundations/space/tokens/) — `spacing`.
- [Layout](/foundations/layout/tokens/) — `breakpoints`.
- [Border radius](/foundations/border-radius/tokens/) — `borderRadii`.
- [Elevation](/foundations/elevation/tokens/) — `depth`: shadows, and `zIndexes`: the layers that decide what covers what. See [Pick a depth](/foundations/elevation/usage/#pick-a-depth) for how to choose.
- [Motion](/foundations/motion/tokens/) — `timing`: durations, and `easing`: how a change speeds up and slows down. They're exports of `@skillsoft/gamut-styles`, not theme keys. See [Pick a pattern](/foundations/motion/usage/#pick-a-pattern) for how to choose.

## Accessing tokens directly

Reach for a token directly only when a [system prop](/foundations/system-props/) can't express what you need — most components should consume tokens through system props instead.

```tsx
// on the theme prop of any styled component
const styles = styled.div`
  color: ${({ theme }) => theme.colors['text-subtle']};
`;

// or imported directly
import { theme } from '@skillsoft/gamut-styles';
const myStyles = css`
  font-size: ${theme.fontSize[14]};
`;
```
