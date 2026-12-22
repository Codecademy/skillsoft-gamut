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

Categories group components by what they do, not by atomic-design tier: `actions`, `containers`, `data-display`, `feedback`, `inputs-and-forms`, `media`, `navigation`, `overlays`, `status`, `typography`, `utilities`. A component family can get its own folder inside a category, such as `actions/Buttons/`.

A page added under a `components/` category appears in the sidebar automatically, except in Data display and Inputs & forms, which list their pages by hand. A page added elsewhere needs its slug added to its section in `packages/gamut-docs/astro.config.mjs`, unless that section autogenerates its sidebar from a folder.

## Pages and stories

The page holds the written documentation and the prose around each example. The examples themselves are stories, and the page shows them with [`StoryEmbed`](#storyembed-show-a-story-on-the-page). The page never retypes a variation or a props table that a story already shows, and prose lives on the page rather than in the story file. Storybook stays the source of truth for reference content.

A component's stories live in one `<Component>.stories.tsx` beside its source, not in `packages/gamut-docs`:

```text
packages/gamut/src/Badge/
  index.tsx
  Badge.stories.tsx   ← the page embeds stories from here
packages/gamut-docs/src/content/docs/components/status/
  badge.mdx
```

Storybook picks up every `*.stories.tsx` under `packages/gamut/src`, `gamut-styles/src`, `gamut-icons/src`, `gamut-illustrations/src`, and `gamut-patterns/src` (the `stories` list in `packages/.storybook/main.ts`). A stories file anywhere else, including in `gamut-docs`, never reaches Storybook, so nothing can embed it. For a package's first stories file, and for file naming and paths, follow `gamut-repo-testing`'s File layout section. For what goes in the file, read [`stories.md`](./stories.md).

Storybook also generates a docs page for each story group from the component's props and JSDoc (`tags: ['autodocs']` in `packages/.storybook/preview.ts`). There is no Storybook `.mdx` file to write, so accurate prop JSDoc is what drives that page. See `docs-in-code.md`.

## Frontmatter and header

Frontmatter takes `title`, `description`, `status` and `source`. The `description` says what the component is, in one sentence.

The site shows `status` and `source` as the header line, directly under the page title and above any tab bar. Don't write a status line in the page body.

```mdx
---
title: Badge
description: A small, read-only label for statuses, attributes, or emphasized information.
status: Current
source: https://github.com/Codecademy/skillsoft-gamut/blob/main/packages/gamut/src/Badge
---

import StoryEmbed from '~/components/StoryEmbed.astro';

## Usage
```

A component split into tabs, such as GridForm, is a folder whose pages each set `tab` (`overview`, `usage`, `tokens` or `reference`), with the Overview as its `index` page. Set `status` and `source` on the Overview only; every tab shows the Overview's values. See the "Pages split into tabs" section of `docs/contributing-components.md` for titles and the sidebar.

Status values carry a promise to the reader, so pick deliberately rather than defaulting. The build rejects any other value:

- `Current`: stable, recommended for use
- `Updating`: in progress, the API may change
- `Deprecated`: still supported but slated for deletion; do not use for new work
- `Static`: reference material, no active development

`source` is the GitHub URL of the component's directory or file on `main`: `https://github.com/Codecademy/skillsoft-gamut/blob/main/` followed by its real path on disk.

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

Do not add a heading to hold two sentences, and do not include a section because the skeleton lists it.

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

**`## Anatomy`** is a numbered list of the component's parts:

```markdown
1. **Leading icon** (optional) — reinforces the badge's message and improves scannability.
2. **Label** — 1–2 words of read-only status or attribute text.
```

**`## Usage examples`** holds goal-first recipes, each an `###` heading named for what the reader is trying to do ("Handling dismissal", "Removing a tag from a list"). Give each one a sentence on when and why, then its embed. A heading followed only by an embed makes the reader guess.

**`## Playground`** is a single embed of the component's Default story, with no prose around it. Don't add per-prop or per-value sections, and don't describe what a control does or what a prop defaults to: readers try each value with the story's controls, and the props table lists the defaults. A case that controls can't show (a gallery, composition, or wiring) belongs in Usage examples.

## Embeds and asides

| Element      | Import                                                   | Use                                     |
| ------------ | -------------------------------------------------------- | --------------------------------------- |
| `StoryEmbed` | `import StoryEmbed from '~/components/StoryEmbed.astro'` | Show a story's live canvas on the page  |
| `StoryLink`  | `import StoryLink from '~/components/StoryLink.astro'`   | Link from prose to a story in Storybook |
| `Aside`      | `import { Aside } from '@astrojs/starlight/components'`  | A tip or caveat worth interrupting for  |

Components work only in `.mdx` pages. In `.md` pages, which cannot import them, use Starlight's `:::tip` or `:::caution` blocks instead of `Aside`, and a page that needs a story embed or link has to be `.mdx`.

### `StoryEmbed`: show a story on the page

```mdx
<StoryEmbed file="Badge.stories.tsx" story="Secondary" height="4rem" />
```

| Prop     | Required    | Value                                                                                                                                                                    |
| -------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `file`   | Yes         | The end of the stories file's path. The file name alone works when it's unique (`Badge.stories.tsx`); add parent folders when it isn't (`GridForm/Buttons.stories.tsx`). |
| `story`  | Yes         | The story's export name exactly as written in the source (`Secondary`, `WithCloseButton`), not its display name or its Storybook id.                                     |
| `height` | No, `10rem` | The iframe's height as a CSS length. Set it to fit the story's content, and leave room for an overlay or menu the story opens.                                           |

It renders the story's canvas in an iframe, with an **Open full story in Storybook →** link below it to the component's Storybook Docs page. The embed looks up the Storybook id from `file` and `story` in Storybook's index, so it keeps working when the meta's `title` changes. Never write a Storybook id or `iframe.html` URL by hand.

### `StoryLink`: link to a story from prose

```mdx
See <StoryLink file="Text.stories.tsx" story="Variants">Text's `Variants` story</StoryLink> in Storybook.
```

It takes the same `file` and `story` as `StoryEmbed`. The link text goes between the tags; name what the reader will see there. It opens the story in Storybook (`?path=/story/<id>`), not a docs page, so use it when a story is worth pointing at but not worth embedding. For a link to another docs page, use a Markdown link (see [Linking](#linking)).

### When an embed doesn't resolve

Both components look up the id when the page renders, which for a built site is at build time. A `file` that matches no stories file, matches more than one, or has no export named `story` fails the docs build (and errors the page in dev), and the error lists the export names in that file. In local development they read Storybook's dev server at `localhost:6006`, and the iframes load from it, so start it with `yarn nx run storybook:dev`. With the dev server down, the lookup reads the last `yarn nx run storybook:build-storybook` output instead, and the embeds render blank; with no build either, the lookup fails.

When a story a page embeds or links to is removed or renamed, update the page in the same change. For a removed single-value story, describe the values in a sentence of prose instead of embedding each one. For a story that now shows several values side by side, put the embed under a heading that names what it shows.

## Linking

Pick the link by where it goes:

| Target                         | Use                                                  |
| ------------------------------ | ---------------------------------------------------- |
| Another page on the docs site  | A root-relative Markdown link                        |
| A story in Storybook           | [`StoryLink`](#storylink-link-to-a-story-from-prose) |
| Anything outside the docs site | A plain Markdown link                                |

**Another docs page**: link to the page's path on the docs site, with a leading and trailing slash.

```markdown
[ColorMode](/foundations/color/)
[Checkbox](/components/inputs-and-forms/checkbox/)
```

The path is the file's path under `src/content/docs/`, lowercased, without the extension: `components/actions/Buttons/fill-button.mdx` is `/components/actions/buttons/fill-button/`. A category's `index` page is the folder path (`/components/actions/buttons/`). Open the target file to confirm the path rather than guessing it. A broken internal link doesn't fail the build, so check each one.

**A story**: use `StoryLink`, never a hardcoded Storybook URL, which breaks when the story's title moves.

**External**: plain Markdown links.

```markdown
[GitHub Repository](https://github.com/Codecademy/skillsoft-gamut)
```

## Overview pages

When a category folder holds more than one component, its `index.md` (or `index.mdx`) is the landing page, an entry point rather than detailed documentation. Give it `sidebar: { label: Overview }` in frontmatter; `components/navigation/index.md` is a reference.

Write a short overview of what the category contains and how the components relate, order the list by importance or usage frequency, and stop there.
