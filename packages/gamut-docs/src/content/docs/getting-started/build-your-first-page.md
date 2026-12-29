---
title: Build your first page
description: A hands-on tutorial that takes you from an installed Gamut app to a working page with layout, typography, a card, and a button.
sidebar:
  order: 2
---

This tutorial builds a small "welcome" page using five Gamut components: `Background`, `GridBox`, `Text`, `Card`, and `FillButton`. By the end you'll have a real page and a feel for how Gamut components compose.

It assumes you've completed [Installation](/getting-started/installation/) and have `GamutProvider` wrapping your app.

## 1. Lay down a colored surface

`Background` paints a color role behind its children and keeps text inside it readable in both color modes. Start your page component with one:

```tsx title="WelcomePage.tsx"
import { Background } from '@skillsoft/gamut-styles';

export const WelcomePage = () => (
  <Background bg="surface-sunken" p={32}>
    {/* content goes here */}
  </Background>
);
```

Run your app. You should see a full-width panel, a step darker than the page, with 32px of padding and nothing in it yet.

## 2. Add a title and an introduction

Drop in `Text` for the page title. The `as` prop controls which HTML element renders, and `variant` sets how it looks. Add a paragraph under it the same way:

```tsx
import { Background } from '@skillsoft/gamut-styles';
import { Text } from '@skillsoft/gamut';

export const WelcomePage = () => (
  <Background bg="surface-sunken" p={32}>
    <Text as="h1" variant="title-lg" mb={8}>
      Welcome to Gamut
    </Text>
    <Text as="p" variant="p-lg" maxWidth="60ch">
      Gamut components read theme values for color, spacing, and typography, so
      this page already matches the rest of a Gamut app.
    </Text>
  </Background>
);
```

Refresh. You now have a title and an introduction in the panel. See [Pick a text style](/foundations/typography/usage/#pick-a-text-style) for how to choose a `variant`.

## 3. Add a section with a grid

Give the next part of the page its own heading. It's an `h2`, one level under the page title. Then add a `GridBox`, a `display: grid` container that accepts Gamut's spacing and layout props:

```tsx
import { Background } from '@skillsoft/gamut-styles';
import { GridBox } from '@skillsoft/gamut';
import { Text } from '@skillsoft/gamut';

export const WelcomePage = () => (
  <Background bg="surface-sunken" p={32}>
    <Text as="h1" variant="title-lg" mb={8}>
      Welcome to Gamut
    </Text>
    <Text as="p" variant="p-lg" maxWidth="60ch">
      Gamut components read theme values for color, spacing, and typography, so
      this page already matches the rest of a Gamut app.
    </Text>
    <Text as="h2" variant="title-sm" mt={32} mb={16}>
      Keep going
    </Text>
    <GridBox gridTemplateColumns={{ _: '1fr', sm: '1fr 1fr' }} gap={24}>
      {/* cards go here */}
    </GridBox>
  </Background>
);
```

The `gridTemplateColumns` object is a responsive prop: one column on small screens, two from the `sm` breakpoint up. You'll see the columns once they have cards in them.

## 4. Add two cards with links

`Card` gives you a contained surface with optional shadow and hover behavior. Put two in the grid, each with a title, some text, and a `FillButton`. The card titles are `h3`, because they're inside the section:

```tsx
import { Background } from '@skillsoft/gamut-styles';
import { Card } from '@skillsoft/gamut';
import { FillButton } from '@skillsoft/gamut';
import { GridBox } from '@skillsoft/gamut';
import { Text } from '@skillsoft/gamut';

export const WelcomePage = () => (
  <Background bg="surface-sunken" p={32}>
    <Text as="h1" variant="title-lg" mb={8}>
      Welcome to Gamut
    </Text>
    <Text as="p" variant="p-lg" maxWidth="60ch">
      Gamut components read theme values for color, spacing, and typography, so
      this page already matches the rest of a Gamut app.
    </Text>
    <Text as="h2" variant="title-sm" mt={32} mb={16}>
      Keep going
    </Text>
    <GridBox gridTemplateColumns={{ _: '1fr', sm: '1fr 1fr' }} gap={24}>
      <Card shadow="patternLeft" p={24}>
        <Text as="h3" variant="title-xs" mb={8}>
          Find a component
        </Text>
        <Text as="p" mb={16}>
          See every component you can use, with its props and examples.
        </Text>
        <FillButton variant="primary" href="/components/">
          Browse components
        </FillButton>
      </Card>
      <Card shadow="patternLeft" p={24}>
        <Text as="h3" variant="title-xs" mb={8}>
          Learn about type
        </Text>
        <Text as="p" mb={16}>
          See how Gamut's text styles work, and how to pick one.
        </Text>
        <FillButton variant="primary" href="/foundations/typography/">
          Read about typography
        </FillButton>
      </Card>
    </GridBox>
  </Background>
);
```

## 5. Check your work

You should now have a page with:

- A `surface-sunken` panel with consistent padding.
- A page title and an introduction.
- A section with its own heading, and a responsive two-column grid that collapses to one column on narrow screens.
- Two cards, each with a title, text, and a primary button that links to another page.

Every prop you used above — `bg`, `p`, `gap`, `mt`, `shadow`, `variant` — comes from Gamut's shared [system props](/foundations/system-props/) or a component's own variant list, which is why they work the same way across components. The [Components](/components/) reference documents each one, and each component page's **Playground** lets you try every value a prop like `shadow` or `variant` can take.

## Next steps

- Skim [Using this site](/getting-started/using-this-site/) to learn how the rest of the docs are organized.
- See the [Forms pattern](/patterns/forms/) to build a form, or [Themes](/foundations/design-tokens/themes/) to change the look of the whole app.
- Look up a component's full API in [Components](/components/).
