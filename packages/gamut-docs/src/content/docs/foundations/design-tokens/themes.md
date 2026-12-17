---
title: Themes
description: What a Gamut theme sets, the two themes Gamut ships (Gamut and Codecademy), and how to switch between them.
sidebar:
  order: 1
---

A theme gives a value to every design token. Components ask for a token by name, such as the `text-default` color or the `rest` elevation, and the theme supplies the value. Each theme sets its own colors, fonts, font weights and shadows, so the same component looks different under each one. Every theme has the same token names, so they all share one type, `GamutTheme`, and a component that type-checks against one theme works on every theme.

[Color tokens](/foundations/color/tokens/) lists the color values, and the [Design tokens](/foundations/design-tokens/) pages list the rest.

## Gamut and Codecademy

| Theme             | Name       | For                  |
| ----------------- | ---------- | -------------------- |
| `gamutTheme`      | Gamut      | Skillsoft products   |
| `codecademyTheme` | Codecademy | Codecademy's product |

`GamutProvider` uses `gamutTheme` when you don't pass a theme.

To compare the two, open any story in Storybook and pick a theme from the **Theme** menu (paintbrush icon in the toolbar). The **ColorMode** menu (circle icon) switches between light and dark.

## Picking one

Pick a theme when you set up `GamutProvider`. See the [Pick a theme](/getting-started/installation/#pick-a-theme) step of Installation.

## Switching at runtime

To change themes while the app runs, keep the theme in state and pass it to the `theme` prop of `GamutProvider`. `GamutProvider` swaps in the new theme's color tokens, and each `ColorMode` sets a `data-gamut-theme` attribute to the theme's name, so the colors inside it come from that theme.

```tsx
import { useState } from 'react';
import { FillButton } from '@skillsoft/gamut';
import {
  GamutProvider,
  codecademyTheme,
  gamutTheme,
} from '@skillsoft/gamut-styles';

export const App = () => {
  const [theme, setTheme] = useState(gamutTheme);
  const nextTheme = theme === gamutTheme ? codecademyTheme : gamutTheme;

  return (
    <GamutProvider theme={theme}>
      <FillButton onClick={() => setTheme(nextTheme)}>Switch theme</FillButton>
    </GamutProvider>
  );
};
```
