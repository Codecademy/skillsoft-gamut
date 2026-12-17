---
title: ESLint rules
description: Gamut-specific ESLint rules and what they enforce.
---

`eslint-plugin-gamut` enforces consistent styling patterns and correct Gamut usage across projects.

## `gamut/no-inline-style`

**Level:** `error`

Disallows inline `style` props on JSX elements — they can't be optimized by build tools and don't benefit from Gamut's design tokens. Use a styled component, system props, or a `states`-driven styled component instead:

```tsx
// Instead of:
<Alert style={{ width: isOpen ? '100%' : '50%' }} />

// Use system props:
<Box width={isOpen ? '100%' : '50%'} />
```

Disable it for third-party components that require inline styles, like framer-motion animations:

```tsx
// eslint-disable-next-line gamut/no-inline-style
<motion.div style={{ transformOrigin: 'center' }} />
```

## `gamut/no-css-standalone`

**Level:** `error`

Disallows importing standalone `.css`/`.scss` files — they bypass theming and can cause specificity conflicts. Use `css`, `variant`, or `states` from `gamut-styles` instead.

## `gamut/import-paths`

**Level:** `error` · Auto-fixable

Enforces three import conventions: use relative imports within the same package, and never append `/src` or `/dist` to a Gamut package import.

```tsx
// Instead of:
import { FillButton } from '@skillsoft/gamut/src';

// Use:
import { FillButton } from '@skillsoft/gamut';
```

## `gamut/no-raw-z-index`

**Level:** `warn` (`error` in Gamut's own repo)

Discourages raw numeric `zIndex` values — in JSX props (`<Box zIndex={2} />`) and style objects (`zIndex`/`'z-index'` in `css()` or styled-component style objects) — in favor of token names from the [`zIndexes` scale](/foundations/z-index/):

```tsx
// Instead of:
<Box position="relative" zIndex={100} />;

// Use a token name:
<Box position="relative" zIndex="foreground" />;
```

For an offset from a layer, use arithmetic on the numeric export, such as `zIndexes.modal + 1`.

Disable it inline, with a comment justifying the choice, for a deliberate in-between value that doesn't map to an existing token:

```tsx
// eslint-disable-next-line gamut/no-raw-z-index -- must sit one layer below the legacy FCN nav (12)
<Box zIndex={11} />
```

## `gamut/no-raw-box-shadow`

**Level:** `warn`

Discourages raw `boxShadow` values in JSX props (`<Box boxShadow="0 2px 4px black" />`) and style objects (`boxShadow`/`'box-shadow'` in `css()` or styled-component style objects) in favor of depth names from the [`depth` scale](/foundations/design-tokens/elevation/#depth): `low`, `low-hover`, `low-pressed`, `medium` and `high`.

```tsx
// Instead of:
<Box boxShadow="0 4px 8px rgba(0, 0, 0, 0.2)" />;

// Use a depth name:
<Box boxShadow="medium" />;
```

The rule allows `none` and the other CSS keywords, expressions like `theme.depth.low`, and rings: shadows with no offset or blur, only spread, like a focus ring or a border drawn as `0 0 0 1px currentColor`.

Disable it inline, with a comment justifying the choice, for a deliberate one-off shadow:

```tsx
// eslint-disable-next-line gamut/no-raw-box-shadow -- the outline is Codecademy's offset look, not a depth
boxShadow: `-8px 8px ${theme.colors['surface-current']}`,
```

## `gamut/prefer-themed`

**Level:** `off` by default · Auto-fixable

Suggests the `themed()` utility over reaching directly into `theme` inside a styled component, for better type safety:

```tsx
// Instead of:
const StyledDiv = styled.div`
  color: ${({ theme }) => theme.colors['action-primary']};
`;

// Prefer:
const StyledBox = styled(Box)(css({ color: themed('colors.action-primary') }));
```

## Configuration

```js
// .eslintrc.js
module.exports = {
  plugins: ['eslint-plugin-gamut'],
  rules: {
    'gamut/no-inline-style': 'error',
    'gamut/no-css-standalone': 'error',
    'gamut/import-paths': 'error',
    'gamut/no-raw-z-index': 'warn',
    'gamut/no-raw-box-shadow': 'warn',
    'gamut/prefer-themed': 'off',
  },
};
```

Override a rule for specific files with `overrides`:

```js
module.exports = {
  overrides: [
    {
      files: ['packages/gamut-illustrations/**'],
      rules: { 'gamut/no-inline-style': 'off' },
    },
  ],
};
```
