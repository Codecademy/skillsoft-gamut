# Component docs: the docs site

Conventions for component pages on the docs site (`packages/gamut-docs`), plus the overview pages that index a category of them. For the `.stories.tsx` files these pages embed, read [`stories.md`](./stories.md).

## Contents

- [Where pages go](#where-pages-go)
- [Pages and stories](#pages-and-stories)
- [Frontmatter and header](#frontmatter-and-header)
- [Section backbone for a component page](#section-backbone-for-a-component-page)
- [Writing each section](#writing-each-section)
- [Embeds and asides](#embeds-and-asides)
- [Linking](#linking)
- [Overview pages](#overview-pages)

## Where pages go

A component page lives at `packages/gamut-docs/src/content/docs/components/<category>/<component-name>.mdx`, named in kebab case (`radial-progress.mdx`).

Categories group components by what they do, not by atomic-design tier: `actions`, `containers`, `data-display`, `feedback`, `inputs-and-forms`, `media-and-assets`, `navigation`, `overlays`, `status`, `typography`, `utilities`. A component family can get its own folder inside a category, such as `actions/Buttons/`.

A page added under a `components/` category appears in the sidebar automatically. A page added under `guides/` needs its slug added to the `Guides` section of `packages/gamut-docs/astro.config.mjs`.

## Pages and stories

The page holds the written documentation and the prose around each example. The examples themselves are stories, in the component's `.stories.tsx` beside its source, and the page shows them with `<StoryEmbed>`. The page never retypes a variation or a props table that a story already shows, and prose lives on the page rather than in the story file. Storybook stays the source of truth for reference content.

Storybook also generates a docs page for each story group from the component's props and JSDoc (`tags: ['autodocs']` in `packages/.storybook/preview.ts`). There is no Storybook `.mdx` file to write, so accurate prop JSDoc is what drives that page. See `docs-in-code.md`.

## Frontmatter and header

Frontmatter takes only `title` and `description`. The `description` says what the component is, in one sentence.

The header is a plain-text line directly after the imports, not a component:

```mdx
---
title: Badge
description: A small, read-only label for statuses, attributes, or emphasized information.
---

import FigmaEmbed from '~/components/FigmaEmbed.astro';
import StoryEmbed from '~/components/StoryEmbed.astro';

**Status:** Current · [Figma](https://www.figma.com/file/…?node-id=29959-39721) · [Source](https://github.com/Codecademy/gamut/blob/main/packages/gamut/src/Badge)
```

Status values carry a promise to the reader, so pick deliberately rather than defaulting:

- `Current`: stable, recommended for use
- `Updating`: in progress, the API may change
- `Deprecated`: still supported but slated for deletion; do not use for new work
- `Static`: reference material, no active development

Drop the Figma link when the component has no design file. The Source link points at the component's directory or file on `main`. Build it from the real path on disk.

## Section backbone for a component page

Every component page follows the same order, described for readers in `getting-started/using-this-site.md`:

```
## Usage
**Best practices:**
**When NOT to use:**

## Anatomy              (skipped for non-visual utilities)

## Usage examples       (skipped when there is no state or wiring to show)
### <Goal-first recipe>

## Playground           (always; embeds the Default story)
```

Some existing pages nest Anatomy as `### Anatomy` under Usage. Match the neighboring pages in the same category.

Do not add a heading to hold two sentences, and do not include a section because the skeleton lists it. An Anatomy section with no diagram is worse than its absence.

## Writing each section

**`## Usage`** opens with what the component is for, in the form "Use `X` to …":

```markdown
Use `Badge` to display read-only information like statuses, attributes, or other information that needs emphasis.
```

The **Best practices** list is a short bulleted list of real guidance: the things a reviewer would otherwise have to say. Advice that would apply to any component ("use consistently", "consider accessibility") is filler; cut it or make it specific.

The **When NOT to use** list is the highest-value part of the page and the one most often skipped. Each bullet names the case, then routes to the component that actually handles it, linked:

```markdown
**When NOT to use:**

- **Interactive, clickable text** — use a [Button](/components/actions/buttons/) or [Anchor](/components/navigation/anchor/) instead.
- **Labeling or categorizing content** — use [Tag](/components/actions/tag/) instead.
```

Writing this section requires knowing the neighboring components. Look at what else lives in the category and in adjacent categories before claiming a boundary.

**`## Anatomy`** is a Figma frame followed by a numbered list of its parts:

```mdx
<FigmaEmbed url="https://www.figma.com/file/…?node-id=29959-39721" />

1. **Leading icon** (optional) — reinforces the badge's message and improves scannability.
2. **Label** — 1–2 words of read-only status or attribute text.
```

The Figma URL must include a `node-id` for the frame. If there is no frame yet, leave a `TODO:` noting that a designer needs to provide one.

**`## Usage examples`** holds goal-first recipes, each an `###` heading named for what the reader is trying to do ("Handling dismissal", "Removing a tag from a list"). Give each one a sentence on when and why, then its embed. A heading followed only by an embed makes the reader guess.

**`## Playground`** is a single embed of the component's Default story, with no prose around it. Don't add per-prop or per-value sections, and don't describe what a control does or what a prop defaults to: readers try each value with the story's controls, and the props table lists the defaults. A case that controls can't show (a gallery, composition, or wiring) belongs in Usage examples.

## Embeds and asides

| Element      | Import                                                   | Use                                                                   |
| ------------ | -------------------------------------------------------- | --------------------------------------------------------------------- |
| `StoryEmbed` | `import StoryEmbed from '~/components/StoryEmbed.astro'` | A live story canvas; takes `file`, `story`, and optional `height`     |
| `StoryLink`  | `import StoryLink from '~/components/StoryLink.astro'`   | A text link to one story; takes `file` and `story`, like `StoryEmbed` |
| `FigmaEmbed` | `import FigmaEmbed from '~/components/FigmaEmbed.astro'` | An anatomy diagram; takes a Figma `url` with `node-id`                |
| `Aside`      | `import { Aside } from '@astrojs/starlight/components'`  | A tip or caveat worth interrupting for                                |

```mdx
<StoryEmbed file="Badge.stories.tsx" story="Secondary" height="4rem" />
```

`file` is the end of the stories file's path; add parent folders when the file name alone is ambiguous, such as `GridForm/Buttons.stories.tsx`. `story` is the story's export name, exactly as written in the source. The embed looks up the Storybook id from Storybook's index, so it survives a change to the meta's `title`. A wrong `file` or `story` fails the docs build with the available export names. Link to a story from prose with `StoryLink` rather than a hardcoded Storybook URL, which breaks when the story's title moves.

When a story a page embeds is removed or renamed, update the page in the same change. For a removed single-value story, describe the values in a sentence of prose instead of embedding each one. For a story that now shows several values side by side, put the embed under a heading that names what it shows.

In `.md` pages, which cannot import components, use Starlight's `:::tip` or `:::caution` blocks instead of `Aside`.

## Linking

**Internal**: a root-relative Markdown link to the page's path on the docs site.

```markdown
[ColorMode](/concepts/color-modes/)
```

Open the target file to confirm the path rather than guessing it. Paths follow the folders under `src/content/docs/`, lowercased.

**External**: plain Markdown links.

```markdown
[GitHub Repository](https://github.com/Codecademy/skillsoft-gamut)
```

## Overview pages

When a category folder holds more than one component, its `index.md` (or `index.mdx`) is the landing page, an entry point rather than detailed documentation. Give it `sidebar: { label: Overview }` in frontmatter; `components/navigation/index.md` is a reference.

Write a short overview of what the category contains and how the components relate, order the list by importance or usage frequency, and stop there.
