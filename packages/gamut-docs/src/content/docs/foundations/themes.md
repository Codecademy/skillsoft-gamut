---
title: Themes
description: The themes Gamut ships (Skillsoft and Codecademy) and how they relate to brands.
---

Every Emotion component in Gamut has typed access to the current theme's tokens, without any extra imports, most commonly through [system props](/foundations/system-props/) or the `theme` prop.

## Available themes

Each theme is one brand of the [color system](/concepts/color-system/), plus that brand's fonts, font weights and shadows:

| Theme             | Brand        | For                                                                                                       |
| ----------------- | ------------ | --------------------------------------------------------------------------------------------------------- |
| `gamutTheme`      | `gamut`      | The default. Replaces `percipioTheme` and `lxStudioTheme`                                                 |
| `codecademyTheme` | `codecademy` | Codecademy's product, rebuilt from the Core theme. Replaces `coreTheme`, `adminTheme` and `platformTheme` |

`GamutProvider` uses `gamutTheme` when you don't pass one. Every theme has the same palette keys and the same roles, so they all share one type, `GamutTheme`, and a component that type-checks against one works on all of them.

The old themes are removed: `coreTheme`, `percipioTheme`, `adminTheme`, `platformTheme` and `lxStudioTheme`. The `color-roles` codemod in `@skillsoft/gamut-codemods` renames them: `coreTheme`, `adminTheme` and `platformTheme` to `codecademyTheme`, and `percipioTheme` and `lxStudioTheme` to `gamutTheme`.

A team that needs its own colors can build its own brand and theme; see [Creating a custom theme](/guides/creating-a-custom-theme/).

## Comparing themes live

Use Storybook's Theme Switcher (paintbrush icon in the toolbar) to preview any component in every theme, and the Color Mode selector to check light and dark for each. Exact color values are theme-specific and aren't reproduced here.

## Choosing a theme

See [Theming your app](/guides/theming-your-app/) for wiring up `GamutProvider` with the right theme for your product.
