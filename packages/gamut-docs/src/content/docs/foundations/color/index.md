---
title: Color
description: How Gamut's colors work, from a few hues to the roles components use in light and dark mode.
tab: overview
---

Gamut's colors come in two layers. Palette colors are the raw ramps, and roles name a job, such as `text-default` or `surface-raised`, and point at a palette color in each mode. Components and app code use roles. [Usage](/foundations/color/usage/) shows how to pick and apply them, and [Tokens](/foundations/color/tokens/) lists the values.

The colors come from a generator in `@skillsoft/gamut-system`. A theme's brand supplies a few hues. The generator turns them into a palette, maps the palette onto roles for light and dark mode, checks every pairing for contrast, and writes the result as CSS, JSON and TypeScript. `@skillsoft/gamut-styles` ships the result for the Gamut and Codecademy themes, so an app never runs the generator.

## How it works

Each step feeds the next one:

1. A brand names a hue for each slot: a family of colors with one job, such as `primary` or `danger`.
2. The generator builds a palette of 11 grades per slot.
3. Roles point at palette colors, once per mode.
4. The build checks contrast and stops if anything fails.
5. The build writes each theme's `tokens.css`, DTCG JSON, and TypeScript constants.
6. `GamutProvider` puts the theme's `tokens.css` on the page.
7. HTML attributes switch the mode inside the page.

The generator lives in `packages/gamut-system/src/`, and its output is checked in at `packages/gamut-styles/src/tokens/generated/<theme>/`.

### Brand inputs

A brand is a `ThemeInput` object with a name and a hue for each of eight slots:

- `neutral-light` and `neutral-dark`, for surfaces, text and borders
- `primary`, for actions, links and focus rings
- `accent` and `accent-alt`, for brand gradients and charts
- `danger`, `warning` and `success`, for status

A brand can set every slot, but only `primary` is required. When the neutrals are left out, the generator derives them from the primary hue. When a status or accent slot is left out, it gets Gamut's default hue, so red still means error.

The generator keeps only the hue of each input. `#3A10E5` means "this blue-violet hue", and the generator decides how light and how colorful each step is.

A brand can also set `initialMode` as `'light'` or `'dark'`, the default mode is `'light'`.

```ts
export const codecademyThemeInput: ThemeInput = {
  name: 'codecademy',
  hues: {
    'neutral-light': '#FFF0E5',
    'neutral-dark': '#10162F',
    primary: '#3A10E5',
    accent: '#FFD300',
    // ...
  },
};
```

When a brand has to keep an exact color the generator wouldn't produce, it can add overrides. An override pins a palette step to a hex value, points a role at a different palette color in one mode, or moves a gradient's colors to another slot. Codecademy uses overrides to keep its exact yellow and to make dark mode's primary action yellow. Overrides go through the same checks as everything else.

Two themes ship: Gamut (`gamutTheme`), the default, and Codecademy (`codecademyTheme`). See [Themes](/foundations/design-tokens/themes/) for how to pick one.

### Palette

Each slot becomes a ramp of 11 grades, from `100` (lightest) to `1100` (darkest). The generator works in [OKLCH](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/oklch), a way of writing a color as lightness, chroma (how colorful it is) and hue. OKLCH lightness matches how bright people see a color, so two colors with the same lightness look equally light whatever their hue.

Every grade has a fixed lightness, and that lightness is the same in every slot and every theme. Chroma is a share of the most color a screen can show at that lightness and hue. Because lightness is fixed, the contrast between two grades barely changes from theme to theme: `primary-800` on `neutral-light-100` has close to the same contrast whatever the primary hue is. That is what lets every theme share one role mapping.

Palette colors are [CSS custom properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties) named `--color-palette-<slot>-<grade>`, for example `--color-palette-primary-800`. A few steps also come in translucent versions, such as `--color-palette-primary-600-a6` at 6% opacity. `--color-white` and `--color-black` sit outside the ramps. Palette colors exist for the system to build roles from. Components don't use them.

### Roles

A role names a job and points at a palette color in each mode. There are 45 roles:

| Family      | Roles                                                                                 | Used for                                                         |
| ----------- | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `surface-*` | `default`, `raised`, `sunken`, `success`, `warning`, `error`, `brand`, `brand-subtle` | Anything with a background: the page, cards, wells, status tints |
| `text-*`    | `default`, `subtle`, `inverse`, `success`, `warning`, `error`                         | Text and icons                                                   |
| `border-*`  | `strong`, `default`, `subtle`                                                         | Borders and dividers                                             |
| `action-*`  | `primary`, `danger` and `neutral`, each with `-hover` and `-pressed`; `disabled`      | Interactive fills and inks: buttons, links, toggles              |
| `state-*`   | `hover`, `pressed`, `selected`                                                        | Translucent layers over elements that have no fill of their own  |
| `viz-*`     | `1` to `8` (categorical), `seq-1` to `seq-4` (sequential)                             | Charts                                                           |
| `shadow-*`  | `key`, `ambient`, `scrim`                                                             | Shadow colors and the dimmed layer behind a modal                |

Each role has one job. `surface-raised` is the lighter surface step: cards, menus, dialogs and form fields, and flat sections with a border. How high something sits comes from its shadow, not its fill. The mapping is the same for every theme: `text-subtle` is `neutral-dark-800` in light mode and `neutral-light-400` in dark mode in both themes. Only the palette under it changes.

Roles are custom properties named `--color-<role>`, for example `--color-action-primary`. The two brand surfaces also have a gradient. `--color-surface-brand` is the flat fallback color, and `--gradient-surface-brand` is the gradient to paint over it. The same goes for `surface-brand-subtle`.

The shadow roles hold only color. Every elevation shadow has two layers, `shadow-key` for the tight edge and `shadow-ambient` for the soft falloff, and the elevation supplies the offset and blur. Raised and hover differ in geometry, not color. `shadow-scrim` is the dimmed layer behind a modal.

## Light and dark mode

Every role points at a palette color once for light mode and once for dark mode. A color mode is the choice between those two. Switching the mode switches every role at once, so a component built on roles works in both modes with no extra code.

A mode switch is an HTML attribute. The `ColorMode` component sets two attributes on its element, `data-color-mode` and `data-gamut-theme`, and every role inside it points at its color for that mode, through plain CSS:

```tsx
import { ColorMode } from '@skillsoft/gamut-styles';

const Panel = ({ children }) => <ColorMode mode="dark">{children}</ColorMode>;
```

Modes nest: a light section can hold a dark panel, which can hold a light card. Each mode block also sets [`color-scheme`](https://developer.mozilla.org/en-US/docs/Web/CSS/color-scheme), so scrollbars and native form controls follow the mode. A page starts in its theme's initial mode, with nothing set on `<html>`.

A theme decides which palette the roles draw from, and a mode decides which of that theme's two mappings is active. The two combine: `action-primary` is a different color in each theme and each mode, but it always means the main action. `data-gamut-theme` names the palette. A page carries one theme's CSS, so every `ColorMode` inside it uses that theme, overrides included. Use `ColorMode`, or `Background` for a colored section; if you set the attributes by hand, set both on the same element.

The `Background` component decides its content mode at build time. For each of the 90 opaque palette colors (the 88 ramp steps, white and black), the generator records whether light-mode or dark-mode content reads better on it. `Background` looks the answer up in that table instead of measuring contrast in the browser on every render.

See [Set a color mode](/foundations/color/usage/#set-a-color-mode) for how to apply a mode or read it in code.

## Checks

The generator refuses to write a theme's files if a check fails, in either mode. It checks that:

- every text role reaches a 4.5:1 [contrast ratio](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) on the surfaces it's meant for;
- every border, action and chart role that carries meaning reaches 3:1, the [non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) minimum;
- the translucent `state-*` roles still meet those minimums once they're laid over each surface;
- `state-pressed` looks visibly different from `state-hover` on every surface;
- 204 text and icon pairings inside 25 real components, such as an `Alert` icon on its tint, meet their minimum.

`border-subtle`, `action-disabled` and the `shadow-*` roles are exempt from contrast: the first is decorative, the second marks an inactive control, and a shadow isn't something to read. Separation of the three status colors for people with color-vision deficiencies is measured and reported, but doesn't fail the build.

The generator runs every check a second time on the values read back out of the theme's own `tokens.css`, so what ships is what was checked. To see the full report, run:

```sh
yarn workspace @skillsoft/gamut-styles validate:tokens
```

## Outputs

Each theme gets its own set of three outputs. No file holds more than one theme:

| Output       | Import                                                                    | For                                                            |
| ------------ | ------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `tokens.css` | `@skillsoft/gamut-styles/tokens/<theme>.css`                              | The theme's colors as custom properties                        |
| DTCG JSON    | `@skillsoft/gamut-styles/tokens/<theme>/{palette,light,dark}.tokens.json` | Tools outside JavaScript, such as design tools and native apps |
| TS constants | `@skillsoft/gamut-styles/tokens`                                          | Code that needs the values or the role table itself            |

`<theme>` is `gamut` or `codecademy`.

The JSON follows the [Design Tokens Community Group](https://www.designtokens.org/) (DTCG) format, a shared JSON format for design tokens. There is one file each for the palette, light roles and dark roles, and each color is OKLCH with its hex value alongside. The TypeScript entry exports the Gamut theme's `palette`, `roles`, `gradients`, `contentModes` and `tokensCss`, plus both themes under `colorThemes`, such as `colorThemes.codecademy.palette`. It doesn't depend on React or Emotion.

A theme's `tokens.css` puts every value inside a [cascade layer](https://developer.mozilla.org/en-US/docs/Web/CSS/@layer) called `tokens`, with the theme's palette and its initial mode on `:root`:

```css
@layer reset, base, tokens, recipes, utilities;

@layer tokens {
  :root,
  [data-gamut-theme='codecademy'] {
    --color-palette-primary-800: oklch(0.4115 0.2344 274.1);
    /* ... */
  }
  :root,
  [data-color-mode='light'] {
    --color-text-default: var(--color-palette-neutral-dark-1000);
    /* ... */
  }
  [data-color-mode='dark'] {
    --color-action-primary: var(--color-palette-accent-300);
    /* ... */
  }
}
```

A theme's overrides sit in its mode blocks, like Codecademy's yellow `action-primary` in dark mode in the previous example.

Styles inside a layer lose to styles outside any layer, whatever the selector. Emotion's styles and your own unlayered CSS override a token value without needing a more specific selector.

## How the colors reach the page

A theme carries its `tokens.css` as a string, and `GamutProvider` injects it as an Emotion global style, the same way it injects its reset and typography styles. A React app gets its theme's colors without loading a file, starts in the theme's initial mode with no attributes on `<html>`, and the colors are in the server-rendered HTML too.

The theme's own colors are `var()` names like `var(--color-surface-raised)`, so `css()`, `variant()`, `states()` and system props work with them.

If your app loads the theme's `tokens.css` itself, pass `useTokens={false}` to `GamutProvider` to skip the injected copy. Loading both does no harm, because the rules are identical. Pages without React or Emotion, such as plain HTML or email, can link the theme's `tokens.css` directly.

The browser floor is set by `tokens.css`, which uses `oklch()`, [`color-mix()`](https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/color-mix), `@layer` and [container query units](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries#container_query_length_units) with no hex fallback. Browsers older than about Chrome and Edge 111, Safari 16.2 or Firefox 113 get no color. Check [oklch support](https://caniuse.com/mdn-css_types_color_oklch) and [color-mix support](https://caniuse.com/mdn-css_types_color_color-mix) against your app's browser list.
