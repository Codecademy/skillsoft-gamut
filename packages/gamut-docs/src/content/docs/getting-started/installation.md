---
title: Installation
description: Add Gamut to a new application and wire up the provider, theme types, and test config.
sidebar:
  order: 1
---

## Add the packages

```bash
yarn add @skillsoft/gamut @emotion/react @emotion/styled
```

Add the rest of the Gamut scope as no-op peer dependencies so your editor's IntelliSense picks up their types:

```json title="package.json"
{
  "peerDependencies": {
    "@skillsoft/gamut": "*",
    "@skillsoft/gamut-icons": "*",
    "@skillsoft/gamut-illustrations": "*",
    "@skillsoft/gamut-patterns": "*",
    "@skillsoft/gamut-styles": "*",
    "@skillsoft/gamut-tests": "*",
    "@skillsoft/variance": "*"
  }
}
```

## Wrap your app in `GamutProvider`

```tsx title="index.tsx"
import React from 'react';
import { render } from 'react-dom';
import { GamutProvider } from '@skillsoft/gamut-styles';

import { App } from './App';

const rootElement = document.getElementById('root');

render(
  <GamutProvider>
    <App />
  </GamutProvider>,
  rootElement
);
```

`GamutProvider` does four things every Gamut app needs:

1. Wraps your app in the theme context. Without a `theme` prop, it uses `gamutTheme`; see [Pick a theme](#pick-a-theme) to use another.
2. Creates an Emotion cache with Gamut's plugins.
3. Injects global styles and the theme's brand colors as CSS variables.
4. Starts the page in the brand's initial color mode.

For Next.js, do this in `_app.tsx`. For Gatsby, do it in both `gatsby-ssr.js` and `gatsby-browser.js` via `wrapRootElement`.

If your app enforces a strict Content-Security-Policy (`style-src` without `'unsafe-inline'`), pass the same nonce your CSP header uses so Emotion's injected `<style>` tags are allowed:

```tsx
<GamutProvider nonce={yourCspNonce}>
  <App />
</GamutProvider>
```

## Pick a theme

A theme sets the colors, fonts, font weights and shadows that Gamut components use. Gamut ships two themes:

| Theme             | Name       | For                                     |
| ----------------- | ---------- | --------------------------------------- |
| `gamutTheme`      | Gamut      | Skillsoft products. This is the default |
| `codecademyTheme` | Codecademy | Codecademy's product                    |

To use the Codecademy theme, pass it to `GamutProvider`:

```tsx title="index.tsx"
import { GamutProvider, codecademyTheme } from '@skillsoft/gamut-styles';

render(
  <GamutProvider theme={codecademyTheme}>
    <App />
  </GamutProvider>,
  rootElement
);
```

Both themes have the same token names, so a component written against one works on the other. To compare them, open any story in Storybook and pick one from the **Theme** menu (paintbrush icon in the toolbar). See [Themes](/foundations/design-tokens/themes/) for what a theme covers and how to switch themes while the app runs.

## Add theme types

Gamut components read their allowed props from your Emotion theme shape, so declare it once:

```tsx title="theme.d.ts"
import '@emotion/react';

// Every Gamut theme shares this type, whichever one your app uses.
import type { GamutTheme } from '@skillsoft/gamut-styles';

declare module '@emotion/react' {
  export interface Theme extends GamutTheme {}
}
```

See the [Emotion TypeScript docs](https://emotion.sh/docs/typescript#define-a-theme) for background on this pattern.

## Start building

```tsx
import { Background } from '@skillsoft/gamut-styles';
import { Text } from '@skillsoft/gamut';

export const App = () => (
  <Background bg="surface-sunken">
    <Text as="h1">Hello World!</Text>
  </Background>
);
```

Continue to [Build your first page](/getting-started/build-your-first-page/) to put a few more components together.

## Testing with Jest and Babel

Gamut ships modern JavaScript from `node_modules`, and Jest skips transpiling `node_modules` by default — so importing Gamut in tests can surface parse errors unless your transform opts those packages in.

```js title="jest.config.js"
transformIgnorePatterns: ['node_modules/(?!(@vidstack/react|@formatjs)/)'],
```

Add more scopes inside the non-capturing group if your dependency tree pulls in other untranspiled ESM packages. If tests only start failing after upgrading Gamut or a transitive dependency, check `transformIgnorePatterns` and your Babel plugins first.
