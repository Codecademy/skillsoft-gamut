---
name: gamut-typography
description: Use this skill when applying Gamut typography tokens — font family, font size, line height, or semantic font weight (including the `fontWeight="title"` difference between Codecademy 700 and Percipio 500). See `gamut-system-props` for system.typography props.
---

# Gamut Typography

Implementation source of truth: `packages/gamut-styles/src/variables/typography.ts` and themes under `packages/gamut-styles/src/themes`.

## Scope by theme

| Themes     | `fontFamily.base` | `fontFamily.accent`                       | `fontWeight.title` |
| ---------- | ----------------- | ----------------------------------------- | ------------------ |
| Codecademy | Apercu stack      | Suisse + Apercu stack                     | 700                |
| Percipio   | Skillsoft Text    | Skillsoft Sans; `monospace` → Roboto Mono | 500                |

Licensing: Apercu is licensed for Codecademy surfaces only; Skillsoft products use the Percipio stack.

Use `fontWeight="title"` for headlines / emphasis roles — never hardcode `700` on Percipio unless SPECIFICALLY noted in Figma designs.

## Font weight (semantic)

| Token   | Codecademy | Percipio |
| ------- | ---------- | -------- |
| `base`  | 400        | 400      |
| `title` | 700        | 500      |

Headlines, CTAs, and buttons should use `fontWeight="title"` so Percipio gets 500, Codecademy gets 700. Literal `700` breaks Skillsoft branding on those themes.

## Font size scale (`fontSize`)

Theme keys: `64`, `44`, `34`, `26`, `22`, `20`, `18`, `16`, `14`.

```tsx
import { css } from '@skillsoft/gamut-styles';
import styled from '@emotion/styled';
import { system } from '@skillsoft/gamut-styles';

const Paragraph = styled.p(system.typography);
<Paragraph fontSize={16} lineHeight="base" />;

const Styled = styled.div(css({ fontSize: 14, fontFamily: 'base' }));
```

## Line height (`lineHeight`)

Tokens: `base` (1.5), `spacedTitle` (1.3), `title` (1.2). Prefer tokens over raw decimals. When text can't use a `Text` `variant`, set `fontSize`, `fontWeight`, and `lineHeight` together: `base` for paragraphs, `spacedTitle` for `title-lg` to `title-xs`, and `title` for `title-xxl` and `title-xl`.

## Line length

Keep paragraph lines between 45 and 80 characters on average. `maxWidth="60ch"` averages about 80 characters a line in Skillsoft Text.

## Accessing typography tokens

```tsx
import { system } from '@skillsoft/gamut-styles';
import { variance } from '@skillsoft/variance';

const Heading = styled.h2(variance.compose(system.typography, system.space));

<Heading
  fontSize={26}
  fontFamily="base"
  fontWeight="title"
  lineHeight="spacedTitle"
  mb={8}
/>;

import { css } from '@skillsoft/gamut-styles';

const Caption = styled.span(
  css({ fontFamily: 'accent', fontSize: 14, color: 'text-subtle' })
);
```

Prefer `<Text>` from `@skillsoft/gamut` with `variant` / `as` — see Storybook [Typography / Text](https://gamut.codecademy.com/?path=/docs-typography-text--docs).

## Codecademy — voice and layout

Do not blindly apply to Percipio without brand guidance.

- `fontFamily="base"` (Apercu): default UI and marketing type. Emphasis inside body copy: Italic, not Bold for intra-paragraph stress.
- `fontFamily="accent"` (Suisse stack): technical accent — code snippets, captions, labels. Use sparingly; glyph box reads larger — step down ~10–15% vs equivalent `base` size.
- Alignment: left-align by default; center only short marketing headlines; avoid right-align except tabs / numerics.
- Letter-spacing: do not tweak tracking unless design specifies.

## Semantic vs visual headings

- `<Text as="h1">` … `<Text as="h6">` gets default heading styles: each tag maps to the same scale as `variant="title-xxl"` … `variant="title-xs"` (`h1` largest through `h6` smallest). Plain `<Text>` defaults to `as="span"` (inherits font size).
- Set `variant` on every heading, so it looks right whatever its level is — e.g. `<Text as="h2" variant="title-sm">`. Don't set `fontSize` instead, because it leaves the weight and line height as they were.
- Start with the page title (`title-lg` on most product pages). Make the titles under it two styles smaller, then go down one style for each level. Below `title-xs`, keep going down to the 18px and then the 16px paragraph variant, with `fontWeight="title"`.
- Pick a paragraph variant by the text's job: 18px for a short introduction under a page title, 16px for body text, 14px for supporting text of up to a few lines (captions, metadata), and 12px for supporting text in a compact space, usually one line (form errors, chart axis labels). Use 12px sparingly. If you aren't sure, use 14px.
- Still pick `h1`–`h6` for document structure and assistive tech; overrides are for intentional divergence between semantics and appearance.
