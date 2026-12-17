---
title: 'Color: Usage'
description: Pick a color role for each job, set a color mode, and check that a page works in light and dark mode.
tab: usage
---

Gamut components are built on color roles, so most of them work in both color modes with no extra work. This page covers picking a role and the parts of color modes that need you to do something. See [Color](/foundations/color/) for how roles and modes work.

## Set a color mode

Wrap a subtree in `<ColorMode>` to force a specific mode, or let it follow the reader's OS-level preference:

```tsx
import { ColorMode } from '@skillsoft/gamut-styles';

const Page = ({ children }) => <ColorMode mode="light">{children}</ColorMode>;
```

```tsx
// Follows the reader's OS-level light/dark preference automatically
const Page = ({ children }) => <ColorMode mode="system">{children}</ColorMode>;
```

### Read the current mode in code

Use these only when you need the mode value itself, not just correctly themed styles:

- `useColorModes()` returns `[mode, modeColors, modes, getColorValue]`, for when you need every mode's values, not just the active one.
- `useCurrentMode(mode?)` returns just the active mode key, or lets you override it.
- `usePrefersDarkMode()` returns a boolean from the reader's OS-level `prefers-color-scheme: dark` media query, independent of whatever `<ColorMode>` is active.

## Pick a role by its job

| Job                                         | Role                                             |
| ------------------------------------------- | ------------------------------------------------ |
| The page, a nav or a header                 | `surface-default`                                |
| A card, popover, menu, modal panel or field | `surface-raised`                                 |
| An inset well, code block or disabled field | `surface-sunken`                                 |
| Body text and headings                      | `text-default`                                   |
| Descriptions, metadata and helper text      | `text-subtle`                                    |
| Anything clickable                          | `action-*`                                       |
| A disabled label, value or field outline    | `action-disabled`                                |
| Hover and press on something with no fill   | `state-hover`, `state-pressed`, `state-selected` |
| A border that carries meaning, like a field | `border-default`                                 |
| A divider, or the edge of a floating panel  | `border-subtle`                                  |
| A shadow's two layers                       | `shadow-key`, `shadow-ambient`                   |
| The dimmed layer behind a modal             | `shadow-scrim`                                   |

```tsx
import { Box, Text } from '@skillsoft/gamut';

const Card = () => (
  <Box
    bg="surface-raised"
    color="text-default"
    border={1}
    borderColor="border-subtle"
    p={16}
  >
    <Text as="h3">Course progress</Text>
    <Text color="text-subtle">Updated 2 hours ago</Text>
  </Box>
);
```

## Use roles, never palette colors

Write `bg="surface-raised"`, not `bg="palette-neutral-light-100"`. A palette color is the same in every mode, so it doesn't change when the mode does, and it breaks dark mode.

## Give raised surfaces a hairline

In light mode `surface-raised` is too close to the page to see on its own, so anything on it takes a `border-subtle` hairline. Floating surfaces, such as menus, popovers, tooltips and toasts, add a shadow that separates them from whatever is underneath. Field outlines and control strokes carry meaning, so they stay `border-default`.

`Card` has two variants: `default` on `surface-raised`, and `brand`, the featured card on the brand gradient. Every card has the hairline. An interactive card adds the raised shadow at rest and, on hover, the `state-hover` layer and a deeper shadow; its border doesn't change.

## Use `text-inverse` on filled controls

A label on a filled action, such as `action-primary`, uses `text-inverse` in either mode. `text-inverse` is only checked against `action-primary`, `action-neutral` and `action-danger`.

```tsx
<Box bg="action-primary" color="text-inverse" px={16} py={8}>
  Start lesson
</Box>
```

## Pair a status tint with a status ink

A status message is a tint behind and an ink on top. An error box uses `surface-error` for the background and `text-error` for the icon and the message; each status ink clears text contrast on its own tint. A floating `Alert` takes the same ink on its border. Show warnings with an icon, not color alone.

## Color a section with `Background`

Use `<Background>` instead of picking a color mode by hand for a section's background. It paints the color you give it and switches the mode inside to whichever one's text reads better on that color. Inside, every role resolves in the new mode, so `text-default` stays readable:

```tsx
import { Background } from '@skillsoft/gamut-styles';

const PromoBand = ({ children }) => (
  <Background bg="action-primary" p={32}>
    {children}
  </Background>
);
```

`<Background>` starts a new color context for everything inside it, so one background can sit inside another. A dark section can contain its own lighter card, and each resolves its own roles.

The color a `<Background>` paints is the `surface-current` role (`--color-surface-current` in CSS). Use it when a descendant needs its ancestor's background, for example to simulate transparency against it.

## Use `viz-*` for charts

Use `viz-1` to `viz-8` for categorical series and `viz-seq-1` to `viz-seq-4` for ordered steps from low to high. Don't rely on color alone to tell series apart; add labels, patterns or markers ([WCAG use of color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)). For the same reason, links keep their underline.

## Check both modes

Toggle color mode with Storybook's **ColorMode** menu (circle icon) while reviewing a component or page, for example on the [Card](https://gamut.codecademy.com/?path=/docs/containers-card--docs) story. A component built entirely from roles and system props needs no other changes to read correctly in both modes. If something looks wrong in one mode only, it's usually a palette color or a raw value that should have been a role.
