# Contributing components and docs

How the Gamut team proposes, builds and documents changes to Gamut. For setup, changesets and testing in another app, see [CONTRIBUTING.md](../CONTRIBUTING.md).

## Prework

We track planned work for Gamut components in the [Gamut Board](https://skillsoftdev.atlassian.net/jira/software/c/projects/GMT/boards/3655/backlog) on JIRA.

- If there's a ticket there you want to take on, send a Slack message to `#gamut-team`
- If the work you'd like to do isn't captured in a JIRA ticket, talk to us first and we'll help create one
- To pitch a change to the design system, attend Gamut Crit, or message `#gamut-team`.

## Writing components

### Component structure

Create your component as an `index.tsx` file in a PascalCase-named folder within its package directory — for example, `packages/gamut/src/ProgressBar/index.tsx`. Consider saving this shape as an editor snippet:

```tsx
import React from 'react';

export type MyComponentProps = {
  /* ... */
};

export const MyComponent: React.FC<MyComponentProps> = (
  {
    /* ... */
  }
) => {
  // ...
};
```

Naming, code comments, formatting, and linking conventions all live in the [Writing guidance](./writing-guidance.md) — read it before writing or revising a component, its props, or its documentation.

### Props documentation

Add a [JSDoc](https://jsdoc.app/) comment to a prop unless it's widespread and self-documenting, like `onClick`. These comments show up in TypeScript on hover, and in the props table of the component's Storybook story:

```tsx
export type ButtonProps = {
  /**
   * The visual style variant of the button.
   */
  variant: 'primary' | 'secondary';

  /**
   * Whether the button is disabled.
   */
  disabled?: boolean;
};
```

- Write full sentences.
- Start a boolean's description with "Whether".
- Document which props are required versus optional, and include type information.
- Use your judgment on borderline cases — when unsure, include the comment.

### Unit tests

Add unit tests next to the code they test, in a `MyComponent.test.tsx` file in the component's directory, using `setupRtl` from `gamut-tests`. Unit test all component logic, with the exception of class names on components that already contain other tested logic.

## Writing stories and documentation

A component needs two things: Storybook stories for interactive reference, and a page on the docs site for a reader deciding whether and how to use it. They live in different packages, so a component change usually touches both.

### Writing the `.stories.tsx` file

Add stories next to the component, in `packages/<package>/src/<ComponentName>/<ComponentName>.stories.tsx`. Set the meta's `title` to the component's category on the docs site, such as `'Status/Badge'` or `'Inputs & forms/Radio'`, so the Storybook sidebar matches the [component categories](../packages/gamut-docs/src/content/docs/components/). Storybook builds that story group's docs page automatically from the component's props and JSDoc (`tags: ['autodocs']` in `packages/.storybook/preview.ts`), so a new component needs no Storybook `.mdx` file — accurate [props documentation](#props-documentation) is what drives that page instead.

Use concrete, realistic example values instead of placeholders like `foo`/`bar` — a boolean controlling a modal should be named `isModalOpen`, not `isBar`, so the example reads like something a consumer would actually write.

Don't abstract a story's rendering into a separate helper component just to stay DRY — Storybook's "Show code" button can't see through that abstraction, so a reader who wants to copy the example gets an unhelpful stub instead of working code:

```tsx
// Avoid: hides the real code behind an abstraction
export const Default: Story = {
  render: (args) => <InfoTipExample {...args} />,
};

// Prefer: the actual code a reader can copy and use
export const Default: Story = {
  render: (args) => (
    <FlexBox center m={24} py={64}>
      <Text mr={4}>Some text that needs info</Text>
      <InfoTip {...args} />
    </FlexBox>
  ),
};
```

### Writing the component doc page

A component's written documentation lives on the docs site, not in Storybook. Add `packages/gamut-docs/src/content/docs/components/<category>/<component-name>.mdx`, kebab-case, under whichever [category](../packages/gamut-docs/src/content/docs/components/) the component belongs to. See [Using this site](../packages/gamut-docs/src/content/docs/getting-started/using-this-site.md) for the five-part structure every component page follows — Header, Usage, Anatomy, Usage examples, and Playground.

A few things specific to writing one of these pages:

- Frontmatter takes `title`, `description`, `status` (`Current`, `Updating`, `Deprecated` or `Static`) and `source` (the component's GitHub URL). There's no `parameters` object. The site shows the status and source under the page title, so don't add a status line to the body.
- Pull in a live Storybook example with `<StoryEmbed file="CTAButton.stories.tsx" story="Default" height="..." />` instead of retyping a prop table or re-describing a variation — Storybook stays the source of truth for that content. `file` is the end of the stories file's path (add parent folders if the file name alone is ambiguous) and `story` is the story's export name. The embed looks up the Storybook id from those, so it keeps working when a story's title moves. Run `yarn nx run storybook:dev` or `yarn nx run storybook:build-storybook` first so the lookup has an index to read. To link to a story from prose instead, use `<StoryLink file="..." story="...">link text</StoryLink>`; never hardcode a Storybook URL, because its id changes when the story's title moves.

A page added under a `components/` category folder appears in the sidebar automatically. A page added anywhere else needs its slug added to its section in `packages/gamut-docs/astro.config.mjs`, unless that section autogenerates its sidebar from a folder.

### Group overview pages

When a category folder holds more than one component, its `index.md` is the landing page — give it `sidebar: { label: Overview }` in frontmatter (see `packages/gamut-docs/src/content/docs/components/navigation/index.md` for reference). Give it a clear overview of what the category contains and how its components relate, organized by importance or usage frequency, and keep it concise — it's an entry point, not detailed documentation.

### Pages split into tabs

A topic can split into several pages that share one heading and a tab bar, such as Color (Overview, Usage, Tokens) or GridForm (Overview, Usage, Reference). The pages sit in one folder, and each one sets `tab` in frontmatter:

| File                           | `tab`      | URL                          |
| ------------------------------ | ---------- | ---------------------------- |
| `foundations/color/index.md`   | `overview` | `/foundations/color/`        |
| `foundations/color/usage.md`   | `usage`    | `/foundations/color/usage/`  |
| `foundations/color/tokens.mdx` | `tokens`   | `/foundations/color/tokens/` |

- `tab` is `overview`, `usage`, `tokens` or `reference`. The tab bar shows them in that order and leaves out any tab without a page.
- The Overview is the folder's `index` page, and every topic needs one: a `tab` page in a folder with no Overview fails the build.
- The Overview's `title` is the topic's name, which every tab shows as its heading. Title the other pages `<Topic>: <Tab>`, such as `Color: Usage`, since search results and the browser tab show that title.
- Only the Overview appears in the sidebar. A sidebar group that lists its folder automatically would also list the other tabs, so list that group's pages by hand in `packages/gamut-docs/astro.config.mjs` (Inputs & forms does this for GridForm).
- Set `status` and `source` on the Overview only. Every tab shows the Overview's values.

`packages/gamut-docs/src/lib/topicTabs.ts` builds the tab bar, and `packages/gamut-docs/src/routeData.ts` keeps the topic highlighted in the sidebar and points Previous and Next through the tabs.

## Pull requests

Fill out the pull request template, including links to the corresponding design file and JIRA ticket.

:::tip
Use a [draft PR](https://help.github.com/en/github/collaborating-with-issues-and-pull-requests/about-pull-requests#draft-pull-requests) to run CI jobs without requesting review — that still deploys a Netlify preview and publishes alpha package versions to npm.
:::

### Publishing updates with breaking changes

If your PR has breaking changes affecting at least one downstream repository — for example, `codecademy-engineering/mono`:

1. Before merging, open PRs in those downstream repositories using your PR's published alpha package versions.
2. Verify those PRs work as expected and get them signed off normally.
3. Merge your Gamut PR.
4. Once the new Gamut package publishes, update the downstream PRs to use it.
5. Merge and deploy those PRs as soon as possible.

If a breaking change might affect other users beyond those you've already coordinated with, mention it in `#gamut-team` too and tag any relevant teams.
