---
name: gamut-repo-testing
description: Use this skill when writing, fixing, or migrating tests in any package of this repo — deciding whether a case belongs in a story `play` or a unit test, writing `play` functions, moving a `*.test.tsx` into stories, or creating and placing any `*.test.*` or `*.stories.tsx` file, including for styles, the color system, and tooling.
---

# Gamut Repo Testing

How tests are written inside skillsoft-gamut. Stories run as tests in a real browser through Storybook's `addon-vitest`, with an axe a11y check after each story. Unit tests run in the same root `vitest.config.ts` workspace: the `jsdom` project for component, hook, and style packages, and the `node` project for Node tooling (ESLint rules, codemods, CLIs).

Every test and story file sits beside the file it tests, in every package. Don't create a `__tests__/` folder; see [File layout](#file-layout).

For `setupRtl`, harnesses, and `MockGamutProvider`, read the shipped [`gamut-testing`](../../../packages/gamut-agent-tools/skills/gamut-testing/SKILL.md) skill. That one is written for apps that consume Gamut. This one covers the conventions for Gamut's own tests.

For which stories a component gets and how each is built (the playground, args, argTypes, deep controls, **Show code**), read [`gamut-writing`'s `stories.md`](../gamut-writing/references/stories.md).

---

## Where a test goes: `play` or unit test

Behavior a user can see or do belongs in a story `play`. Contracts the DOM can't show belong in a unit test.

| What you're asserting                                                                                  | Where                                                   |
| ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------- |
| Rendered content, roles, accessible names, `aria-*` overrides                                          | `play`                                                  |
| Interactions: click, type, keyboard, hover, focus, and the callbacks they fire (`fn()` spies)          | `play`                                                  |
| Overlays opening and closing (Dialog, Modal, Popover, Menu, tooltips), focus trapping and focus return | `play`                                                  |
| Geometry: positioning, offsets, scroll behavior (`getBoundingClientRect` needs real layout)            | `play`                                                  |
| RTL behavior                                                                                           | `play` with `globals: { direction: 'rtl' }`             |
| A visual state with nothing to interact with                                                           | Story with no `play` (a11y still runs)                  |
| Ref forwarding, imperative handles (`ref.current.focus()`, exposed methods)                            | Unit test                                               |
| Hooks, pure functions, utilities, reducers                                                             | Unit test                                               |
| Colors, spacing, class names, raw CSS                                                                  | Neither: drop it. Visual regression and a11y cover this |

A component made only of styling (like `Text`) gets stories and no unit test. When a unit test is still needed, keep it to the contracts in the unit-test rows above.

### Granularity

A story is one rendered state, and its `play` is one user flow: the steps a person takes toward one goal, with assertions along the way.

- Keep steps in one `play` when each depends on the state the last one left: select an option, remove it, then clear all.
- Split them into separate stories when they're independent or need different args: filtering, resetting filters, and row actions on a DataTable each get their own story.
- Several variations of one behavior can share a `play` when each resets first: a `Dismissal` story can exercise confirm, cancel, the close button, inside-click, and Escape, reopening between each.

If the story's name needs "and", it's two stories. A failing `play` stops at its first failure, so independent checks in one `play` hide each other.

### Stories tagged `!test`

`tags: ['!test']` keeps a story in Storybook and the docs but out of the Vitest run, so neither its `play` nor axe runs. It has two uses:

- **A known bug.** The story shows a ticketed bug that would fail the run today (Video `YoutubeWithCaptions`, Markdown `WithoutPlayerEmbed`). Keep the story and its tag as they are until the fix lands, and remove the tag in the change that fixes the bug.
- **A catalog gallery.** Full galleries of icons, illustrations, and patterns render every asset, and testing each one isn't worth the run time.

### Stories tagged `test-only`

`tags: ['test-only']` is the opposite of `!test`: the story stays in the Vitest run, so its `play` and axe still run, but readers never see it. Storybook's docs pages leave it out, the sidebar hides it until someone selects the tag in the sidebar's tag filter, and the gamut-docs build fails if a page embeds or links it. The tag is defined in `packages/.storybook/main.ts`.

It has two uses:

- **A behavior test readers don't need to see.** The story exists for its `play`, and its render shows nothing the playground or another story doesn't: an edge case (empty options, numeric values), a precedence rule (a deprecated prop against its replacement), a regression check, or a state a control already reaches. A story readers learn from stays visible, even when its `play` is the main reason it exists.
- **An a11y grid.** axe only checks what renders, and only in the color mode the story renders in. A grid story renders every variant, size, and visual state of a component side by side in one color mode and theme, so one axe run covers every value, dark mode included. Each component gets four grids, one per theme and mode (Gamut and Codecademy, light and dark), all tagged `test-only`. `ButtonExamples.stories.tsx` is the reference. Readers see the playground and the docs page's prose instead.

Rules for every `test-only` story:

- The first story in a file is the docs page's playground, so it is never `test-only`. Storybook's `Primary` and `Controls` blocks read it whatever its tags, and the docs page's sidebar entry takes its tags, so a `test-only` first story hides the whole docs page.
- When every story in a file is `test-only`, tag the meta instead, with `!autodocs` so the file gets no docs page: `tags: ['test-only', '!autodocs']` (as in `ButtonExamples.stories.tsx`).
- Before tagging, search `packages/gamut-docs` for `story="<ExportName>"`, and remove or repoint each embed and link.

Rules for a11y grids:

- **Grid data.** Define one `grid` after `meta`: `columns` names the column headers, and each row has a `label` and `cells` keyed by column. Leave a key out where the row's combination doesn't exist (CTAButton only has `primary` at one size). That shared data is an exception to the inline-markup rule in [`stories.md`](../gamut-writing/references/stories.md#show-code-render-examples-inline), since no reader sees a grid or its Show code.
- **Stories.** `a11yGridStory(mode, grid)` from `~storybook/blocks` builds each story's `globals` and `render`; `mode` is `gamutLight`, `gamutDark`, `codecademyLight`, or `codecademyDark`. Name the four stories `<Component>GamutLight`, `<Component>GamutDark`, `<Component>CodecademyLight`, and `<Component>CodecademyDark`. The theme decorator reads the `globals`, in Storybook and in `yarn test:stories` alike. Render components without their `mode` prop, so they take the mode from the theme the way they do in an app.
- **The tag.** Storybook builds the sidebar from the file's source without running it, so it only sees a `tags` array written in the file. Put the four grids at the end of the component's stories file, and write the tag next to the helper: `export const BadgeGamutLight: Story = { tags: ['test-only'], ...a11yGridStory('gamutLight', grid) };`. A grid that spans a component family gets its own file with the tag on the meta, and each story is just `a11yGridStory(...)`, as in `ButtonExamples.stories.tsx`.
- **Contents.** Variants × sizes × visual states: selected, checked, error, and hover or focus where the component can render them without interaction. A grid has no `play`; behavior belongs in the component's other stories.
- **Disabled.** Leave disabled rows out until the disabled-label contrast fix lands. They fail axe today (the stories marked `a11y: { test: 'todo' }`), and `todo` on a grid would hide every other violation in it.
- **Overlays.** An overlay grid (Popover, Modal, ToolTip) renders its content open, inline or static, because axe can't check content that's closed behind a trigger. This is an exception to [Overlays](#overlays), which applies to stories readers see.
- **Coverage.** Because a grid covers every value, removing a single-value story never drops axe coverage. A variant value doesn't need to be moved onto another story just to keep it checked.

### Migrating a unit test into stories

1. List every `it()` in the `*.test.tsx`.
2. Port every behavioral case into a story `play`: hover reveals, focus, `aria-label` overrides, click handlers, close paths. Only pure style assertions may be dropped; name each one you drop in your summary.
3. Keep the component's existing demo stories, converted to the conventions below.
4. Move ref and imperative contracts into a co-located `<Component>.test.tsx`.
5. Delete the old test once every `it()` maps to a story or a remaining unit test.

---

## File layout

Co-locate every test and story next to the file it covers, in every package:

```text
packages/gamut/src/Modals/
  Dialog.tsx
  Dialog.stories.tsx
  Dialog.test.tsx
packages/gamut-system/src/
  generate.ts
  generate.test.ts
```

- Name a test after the file it tests, beside it: `Dialog.tsx` → `Dialog.test.tsx`, `generate.ts` → `generate.test.ts`, `ConnectedForm/utils.tsx` → `ConnectedForm/utils.test.tsx`. Name stories `<Component>.stories.tsx`.
- A test of a contract that spans several files goes beside the module that owns the contract, named after it. For the Gamut theme's tokens, that's `gamut-styles/src/themes/gamut.test.ts` next to `themes/gamut.ts`.
- Never create a `__tests__/` folder, including in a new package. A co-located test shows up next to the code it covers, and it moves or is deleted along with it.
- Before writing a unit test at all, check [Where a test goes](#where-a-test-goes-play-or-unit-test). A component's behavior goes in a story `play`, and color, spacing, or CSS assertions get no test.
- Import with relative paths (`./Dialog`, `../Box`). A self-import of `@skillsoft/gamut` from inside the package fails the `import-paths` lint rule. Import argTypes and blocks from `~storybook/*`.
- Put shared data and scaffolding the stories need inside the `.stories.tsx` file. A separate helper file gets swept into the library build. The markup that renders the component being documented stays inline in each story, never in a shared example component; see [`stories.md`](../gamut-writing/references/stories.md#show-code-render-examples-inline).
- A package that gains its first co-located story needs `**/*.stories.{ts,tsx,js,jsx}` in its `tsconfig.lib.json` `exclude`, and a `directory` entry in `packages/.storybook/main.ts`.
- Keep story file paths to letters, digits, `-`, and `_`. A space or `&` in a folder name hangs Vitest browser mode at module load, before `testTimeout` can catch it. A `title` can still use them (`'Inputs & forms/Radio'`).

---

## Writing test and story files

- Add no comments of your own to test or story files (no file headers, no JSDoc on stories, no inline notes in `it` or `play` bodies); let names and code carry intent. Leave comments people have written in place.
- Assert presence with a bare query, and absence with `toBeNull()`. This applies to `view`, `canvas`, and `screen`, and to every `getBy*`/`queryBy*` variant:

```tsx
view.getByRole('button', { name: 'Save' });
expect(view.queryByRole('dialog')).toBeNull();
```

### Warnings in test output

Treat every React, Framer Motion, or Storybook warning a run prints as a bug, and find its source before fixing it:

- **The story or test is the source** (a missing handler, duplicate data, a bad arg): fix the story or test.
- **The component is the source** (the story is a valid use of the component and still warns): keep the story as written, since it shows how consumers use the component. Reshaping it until the warning stops hides a bug they will hit. For example, a `TableHeader` passed as a `List` child stays a child even while it warns about `<thead>` inside `<tbody>`. Then:
  - **A component you're building** gets the fix in the same change.
  - **An existing component** gets a ticket, or a note on a matching ticket under the [GMT-1832](https://skillsoftdev.atlassian.net/browse/GMT-1832) epic, rather than a fix inside a story or test cleanup branch. Tell the user which ticket covers it.

---

## Story `play` functions

```tsx
import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { expect, fn, screen, waitFor } from 'storybook/test';

import { FillButton } from '../Button';
import { Dialog } from './Dialog';

const meta: Meta<typeof Dialog> = {
  title: 'Overlays/Dialog',
  component: Dialog,
  args: {
    title: 'Delete file',
    children: 'This cannot be undone.',
    confirmCta: { children: 'Delete' },
    onRequestClose: fn(),
  },
  render: function DialogWithTrigger(args) {
    const [isOpen, setIsOpen] = useState(false);
    return (
      <>
        <FillButton onClick={() => setIsOpen(true)}>Open dialog</FillButton>
        <Dialog
          {...args}
          isOpen={isOpen}
          onRequestClose={() => {
            setIsOpen(false);
            args.onRequestClose();
          }}
        />
      </>
    );
  },
};

export default meta;
type Story = StoryObj<typeof Dialog>;

const openDialog: NonNullable<Story['play']> = async ({
  canvas,
  userEvent,
}) => {
  await userEvent.click(canvas.getByRole('button', { name: 'Open dialog' }));
  await screen.findByRole('dialog');
};

export const Dismissal: Story = {
  play: async (context) => {
    const { args, userEvent } = context;
    await openDialog(context);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    await expect(args.onRequestClose).toHaveBeenCalledTimes(1);
  },
};
```

### Queries: `canvas` by default, `screen` for floating elements

- Query with `canvas` from the play context. It is scoped to the story's own DOM.
- Use `screen` only for elements portaled to the end of `<body>`: dialogs, modals, popovers, menus, tooltips, floating tips. The trigger that opens them is still in the canvas, so click it through `canvas` and query the overlay through `screen` (see `openDialog` above).

### Imports and context

- Import `expect`, `fn`, `waitFor`, and `screen` from `storybook/test`.
- Destructure `canvas` and `userEvent` from the play context; skip a manual `within(canvasElement)` or a separate `userEvent` import.
- A `play` with no `await` is a plain function, not `async`, or `@typescript-eslint/require-await` fails:

```tsx
play: ({ canvas }) => {
  canvas.getByRole('link', { name: 'Docs' });
},
```

### Overlays

Render overlays closed behind a trigger button and let `play` click them open. The Docs page renders every story stacked and doesn't run `play`, so stories with `isOpen: true` in args stack open overlays over each other. a11y runs after `play`, so it still checks the open overlay. Even a story that only shows an open state carries a `play` that opens it.

axe checks whatever state a `play` ends in, so a `play` that tests close paths ends with the overlay closed. Leave every other overlay story open at the end. Each variant's open state is checked by the component's a11y grid, which renders the content open (see [Stories tagged `test-only`](#stories-tagged-test-only)), so a variant doesn't need a story of its own to get checked.

Give every trigger in a file the same label ("Open dialog"), so one `openX` helper opens the overlay in every story.

Wire the render's close handler to both local state and the `args` spy, so the overlay really closes when clicked by hand in Storybook and the spy still records the call.

A story's `play` replaces the meta's `play` rather than composing with it. When `meta.play` opens the overlay, a story with its own `play` calls the open helper itself.

### Spies

`fn()` spies in `meta.args` reset between stories. Within one `play`, assert a spy's count right after the action that fires it: several close paths (Escape, the close button, the cancel CTA) can route through the same handler, so a count checked at the end is off.

### File order

Imports, then `meta`, `export default meta`, and `type Story`, then helpers (play helpers, data, `fn()` mocks, and scaffolding), then stories. Anything `meta` references while it is evaluated (such as `play: openDialog`) stays above `meta`, because `const` isn't hoisted.

### Args and render

Args, `render`, argTypes, and deep controls live in [`stories.md`](../gamut-writing/references/stories.md).

---

## Unit tests

Use `setupRtl` from `@skillsoft/gamut-tests`, defined once per file. Keep the file to the contracts a `play` can't reach. Vitest globals are off, so import `describe`, `it`, `expect`, and `vi` from `vitest`:

```tsx
import { setupRtl } from '@skillsoft/gamut-tests';
import * as React from 'react';
import { describe, expect, it, vi } from 'vitest';

import { Dialog } from './Dialog';

const renderView = setupRtl(Dialog, {
  isOpen: true,
  title: 'Hello world',
  children: 'Close me please',
  confirmCta: { children: 'Confirm' },
  onRequestClose: vi.fn(),
});

describe('Dialog', () => {
  it('forwards containerFocusRef to the dialog container', () => {
    const containerFocusRef = React.createRef<HTMLDivElement>();
    const { view } = renderView({ containerFocusRef });

    expect(containerFocusRef.current).toBe(view.getByRole('dialog'));
  });
});
```

When a test triggers a `console.warn` or `console.error` that the component is designed to emit, spy on it, silence it, assert the exact call, and restore it. Spy only on output the component means to produce. A React warning is a bug (see [Warnings in test output](#warnings-in-test-output)):

```tsx
const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
const error = new Error('Font loading failed');
mockGetFonts.mockImplementation(() => {
  throw error;
});

renderView();

expect(warn).toHaveBeenCalledWith('Font loading failed:', error);
warn.mockRestore();
```

---

## Running

Run these from the repo root on Node 22.22.2. Vitest's story globs and eslint's `tsconfig.json` lookup both break from another directory.

| What                                                   | Command                                                     |
| ------------------------------------------------------ | ----------------------------------------------------------- |
| Stories, filtered by path                              | `yarn test:stories <path filter>`                           |
| Stories, watch mode                                    | `yarn test:stories:watch <path filter>`                     |
| Unit tests (`jsdom` and `node`), filtered by path      | `yarn test:unit <path filter>`                              |
| Unit tests, one project                                | `yarn vitest run --project=jsdom <path filter>` (or `node`) |
| Unit tests, watch mode                                 | `yarn vitest --project=jsdom <path filter>`                 |
| Every test, building each package's dependencies first | `yarn test`                                                 |
| Rerun a package's whole `test` target on every change  | `yarn test:watch` (no path filter)                          |
| Lint the files you touched                             | `node_modules/.bin/eslint <files>`                          |

Unit tests load other packages in this repo from their built `dist`, not their source: a test in `packages/gamut` that imports `@skillsoft/gamut-styles` gets `packages/gamut-styles/dist`. `yarn test` first builds the packages each tested package depends on (plus `gamut-icons` and `gamut-patterns`); a filtered `yarn vitest run` does not. After editing a package that another package imports, build it (`yarn nx build <package>`) or run `yarn test` before trusting a filtered run.
