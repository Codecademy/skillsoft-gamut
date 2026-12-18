# Story files (`.stories.tsx`)

Which stories a component gets and how each one is built: the playground, args, argTypes, deep controls, and the **Show code** source. For `play` functions, overlays, queries, spies, `!test` and `test-only` tags, file layout, file order, comments, warnings, and running stories, read [`gamut-repo-testing`](../../gamut-repo-testing/SKILL.md).

Every story does three jobs at once: it is a live example on the docs site, a Vitest test (its `play`), and an axe a11y run. Decide what to add, change, or remove with all three in mind.

## Contents

- [The playground](#the-playground)
- [Which stories to write](#which-stories-to-write)
- [Removing or folding a story](#removing-or-folding-a-story)
- [Show code: render examples inline](#show-code-render-examples-inline)
- [Args or render](#args-or-render)
- [argTypes](#argtypes)
- [Deep controls](#deep-controls)
- [Show code source](#show-code-source)
- [Title, names, and values](#title-names-and-values)
- [Known gaps](#known-gaps)
- [Auditing a story file](#auditing-a-story-file)

## The playground

`Default` is the component's playground. It is the first story in the file, the docs page's `## Playground` embeds it, and every control on it changes what renders.

- The render spreads `{...args}` onto the component. Anything the render sets after the spread, or hardcodes in place of an arg, silently overrides its control. ConnectedForm once spread `connectedFormProps` after `args`, and the `defaultValues` and `validationRules` controls did nothing.
- Clicking the rendered component changes it, as it would in an app. A `Toggle` or `Checkbox` keeps local state synced to its arg, as Checkbox `Default` does, so clicking it in the canvas toggles it. `useArgs` doesn't re-render in the Vitest runner, so use local state instead.
- A missing control means docgen inferred the prop's type wrong. Fix the type at the source: redeclare the prop on a Gamut type (as `disabled` was added to `BaseInputProps` and `ButtonBaseProps` so the propFilter keeps it), or fix the union. A non-boolean control is never fixed by putting the prop's default into `args`, and a boolean needs no arg at all, since **Set boolean** gives a working toggle.

## Which stories to write

The playground covers every value a control can reach. Beyond it, a story earns its place by showing something the playground can't.

| Kind                                                                                                                                                             | Keep it as its own story?                                                                                                         |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Composition with other components, controlled or async state, non-serializable props, accessible-labelling guidance, an edge case worth documenting              | Yes                                                                                                                               |
| **Pattern story**: a usage pattern readers copy, such as ToolTip `Disabled` (a tooltip on an `aria-disabled` button), accessible labelling, or an "as X" example | Yes, even when its props or checks would fold elsewhere. The docs embed it to teach the pattern. If you can't tell, ask the user. |
| A behavior test: a `play` exercising one user flow                                                                                                               | Yes. Tag it `test-only` when its render shows readers nothing new (see `gamut-repo-testing`)                                      |
| An **a11y grid**: every variant × size × visual state, one per theme and color mode (Gamut and Codecademy, light and dark)                                       | Yes, every component gets them, tagged `test-only`. Their rules are in `gamut-repo-testing`                                       |
| A single prop value the playground's controls already reach                                                                                                      | No. The playground shows it and the a11y grids check it (see the next section)                                                    |
| A single form state (`Error`, `Disabled`, `Validated`)                                                                                                           | No. Put the state on a story that already exists, such as `WithinFormGroupError`                                                  |

Every grid is an a11y grid: it exists for axe, and readers never see it. Readers meet a component's values through the playground's controls and the docs page's prose. Combining unrelated tests to cut the story count is a different thing, covered under [folding](#removing-or-folding-a-story).

## Removing or folding a story

Removing a story drops a docs example, a test, and an a11y run at once. Before you remove one, account for all three:

1. **Every variant value is still axe-checked.** A component's a11y grids render every variant, size, and visual state in each color mode and theme (see `test-only` in `gamut-repo-testing`), so removing a single-value story drops no coverage. When the component has no grids yet, add them before removing the story; don't move the value onto another story's args just to keep it checked.
2. **Every unique `play` assertion moves onto another story's `play`.** Adjust that story's args if it needs them. A new `*.test.tsx` is only for what a `play` can't assert (see the play-or-unit-test table in `gamut-repo-testing`).
3. **No docs page embeds it.** Search `packages/gamut-docs` for `story="<ExportName>"` (pages embed with `StoryEmbed` and link with `StoryLink`, both by `file` and `story`). Where a page embedded it, describe its values in prose there.

**Fold** a story into another only when the two show the same thing, one is a subset of the other, or a single value fits onto an existing story. Keep independent behaviors in separate stories: each story is its own named test, and a combined `play` stops at its first failure, hides the checks after it, and comes to depend on order (shared `fn()` spies, leftover open state). The test for a `play`'s size is in `gamut-repo-testing`'s Granularity section.

## Show code: render examples inline

When a reader clicks **Show code**, Storybook prints either the story's source or JSX for what the story returns (see [Show code source](#show-code-source)), and neither looks inside a component the story defines. A story that renders a wrapper component shows the reader the wrapper. Write the real markup in the story's `args` or `render`, so every snippet can be pasted into a project as is. Repetition across stories is the right trade.

```tsx
// ❌ Show code prints <InfoTipExample {...args} />
export const Default: Story = {
  render: (args) => <InfoTipExample {...args} />,
};
```

```tsx
// ✅ Show code prints the actual usage
export const Default: Story = {
  render: (args) => (
    <FlexBox center m={24} py={64}>
      <Text mr={4}>Some text that needs info</Text>
      <InfoTip {...args} />
    </FlexBox>
  ),
};
```

A component defined inside `render` hides the example the same way. In an args story, Show code prints `<DismissibleContent />`. Where it prints the source, the reader still has to unwrap an extra component before pasting:

```tsx
// ❌ An inner component just to call hooks
export const Dismissible: Story = {
  render: () => {
    const DismissibleContent = () => {
      const [isVisible, setIsVisible] = useState(true);
      return <Alert onClose={() => setIsVisible(false)}>Saved</Alert>;
    };
    return <DismissibleContent />;
  },
};
```

```tsx
// ✅ Hooks called directly in a named render
export const Dismissible: Story = {
  render: function DismissibleAlert() {
    const [isVisible, setIsVisible] = useState(true);
    return <Alert onClose={() => setIsVisible(false)}>Saved</Alert>;
  },
};
```

- A render that calls hooks is a named function expression, `render: function DismissibleAlert() {...}`, with the hooks called directly in it. The name is what lets the rules-of-hooks lint pass, so this is the one place a story uses `function` over an arrow. It replaces an inner component written only so hooks could run.
- Share play helpers, data, `fn()` mocks, and scaffolding the reader doesn't need to see, such as a long list of rows, between stories. Anything that renders the component being documented, along with the markup and state wiring around it, stays inline in each story, even when that repeats. A `render` on `meta` that every story shares is fine, such as the trigger and overlay in `gamut-repo-testing`'s Dialog example: it's still inline markup, and Show code prints it. The rule is against defining a component to hold the example. The one exception is a component's a11y grids: readers never see them, so the grids for each theme and mode share one render helper.
- Styled components (`Box`, `FlexBox`, `GridBox`, anything made with `styled()`) go in a story-level `render`, never in `args`, including nested `children` and arrays like `views`. Their `__emotion_real` property makes control inference log "We've detected a cycle in arg".

## Args or render

| Goes in `args`                                                     | Goes in `render`                                                       |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| Anything a reader should change from the controls panel            | Non-serializable values: functions with logic, refs, styled components |
| `fn()` handlers, usually in `meta.args` so every story shares them | Hooks and local state                                                  |
| The values that make this story what it is                         | Surrounding layout or structure the example needs to make sense        |

- Prefer `args` alone for a simple variation, and add a `render` only when the example needs surrounding markup, state, or layout.
- A story sets only the args that make it what it is. The rest come from `meta.args`.
- A story that sets `checked` or `value` also sets `onChange: fn()`, or React warns about a controlled input with no handler.
- Give each field, column, or item in story data its own `name` or `key`. A copied entry that keeps its name produces a duplicate-key warning.

## argTypes

Docgen infers most controls and the props table's Type and Default columns from the component's types. Add an `argTypes` entry only when inference can't do the job:

- a `mapping` select, where the control's string key maps to a component or ReactNode (an icon, a pattern);
- a control that must be off: `control: false` for refs, `table: { disable: true }` for a row;
- a description docgen doesn't have;
- a type docgen gets right that Storybook has no control for, such as `string | number` (`control: 'text'`, as on SelectDropdown `inputWidth`);
- a deep-controls path (see the next section).

Restating a union docgen already infers (`variant`, `size`) is noise; check the props table on the component's Storybook Docs page before adding one. `packages/.storybook/main.ts` sets `shouldExtractLiteralValuesFromEnum`, so unions typed through a named alias infer too. When one still shows as an object, look at why docgen misses it before writing options by hand.

Every argType you add sets both table summaries:

- `table.type.summary`: the valid values (`'left | right'`).
- `table.defaultValue.summary`: the **component's** default, read from its prop destructuring or JSDoc. A story's own value in `args` is not the default. Leave it out for props with no component default.

Derive `options` and `type.summary` from one runtime source so they stay in sync (`options: sizes`, `summary: sizes.join(' | ')`). Use the component's runtime export when it has one (Text's `typographyStyleVariants`, the `fontSize` scale), otherwise a plain `as const` array in the story. A TypeScript type is erased at runtime, so `XProps['variant']` can't supply options, and `Exclude<…>` type gymnastics aren't worth it. Leave the component's source alone; editing it just to export a values array has broken its `variant()` inference before.

Nested props that recur across components have shared helpers in `packages/.storybook/argTypes` (import from `~storybook/argTypes`): `buttonArgTypes`, `closeButtonPropsArgTypes`, `gridFormArgTypes`, `infotipNestedArgTypes`, `popoverPropsArgTypes`, `tipPropsArgTypes`, and the options in `tipOptions.ts`. Use or extend one before hand-writing `foo.bar` entries. A story-specific tweak goes in the story's own `argTypes` after the spread, the way Alert disables `closeButtonProps.hidden`, rather than as a new option on the helper.

## Deep controls

Deep controls flatten a nested object prop into one control per field (`closeButtonProps.tip`, `submit.size`). They are off by default; turn them on with `parameters: { deepControls: { enabled: true } }`.

- Turn them on where nested args recur or a shared argTypes helper covers them: DataList, DataTable, the GridForm stories, Alert, Dialog, Modal, Coachmark, FormGroup, FormGroupLabel, Checkbox, Radio, SelectDropdown, ConnectedFormGroup, IconButton.
- Leave them off for a one-off nested object, where the plain object control reads fine: translations (DatePicker, Video, BarChart), BarChart `title` and `styleConfig`, Markdown `skipDefaultOverrides`.
- When only one or two stories in a file use nested args, set the parameter on those stories rather than on `meta`.
- With deep controls on, a union prop a story sets to a string in `args` gets a text control, replacing the inferred radio or select. Give it an explicit `control: 'radio'` or `control: 'select'`. Leave `options` out when docgen already shows the union as an enum in the props table; otherwise add `options` and both summaries (Alert `type` and `placement`, SelectDropdown `size`).
- Hide the parent row with `table: { disable: true }`, so the table shows the flattened rows instead of a duplicate object row.

## Show code source

What **Show code** prints depends on whether the story takes args:

- **A story that takes args** (no `render`, or a `render` with an `args` parameter) prints JSX generated from the element the story returns, with the current arg values filled in. The snippet follows the controls. It's a snapshot, though: state shows up as its current value (`value={[]}`) and handlers as `() => {}`.
- **A `render` with no parameter** (`render: function DismissibleAlert() {...}`) prints the whole story export as written: `render` with its hooks and handlers, and also `play` and `parameters`. The controls panel has nothing to drive.

A story gets one or the other, so pick by the story's job:

- **The playground and simple variations take args.** Working controls and a snippet that follows them are the point. The props table and controls live here.
- **A story that teaches wiring takes no args.** For controlled state, dismissal, a trigger, or a form hook, the full source is the point, and controls wouldn't add anything the playground doesn't already have. The reader also sees the `play`, so keep it short and readable: name it after a user flow, and pull long steps into a named helper.
- **When a story seems to need both,** first see whether it can be two stories: the playground for controls, plus a pattern story for the wiring. When it has to stay one story that takes args, set `parameters: { docs: { source: { type: 'code' } } }`, which makes Show code print the whole export instead of the snapshot. ConnectedForm `Default` is the playground, so it takes args, and generating its snippet crashed the page. The SelectDropdown creatable stories take args for the `fn()` spies their plays assert on, and the snapshot would drop their `useState` wiring.

Show code always comes from the story itself. Don't hand-write the snippet with `docs: { source: { code: '...' } }`: nothing checks the string against the render, so it drifts. Don't set `sourceState` under `docs.source` either; Storybook only reads it from `docs.canvas`, so it does nothing there. If a render is too noisy to read as an example, simplify the render.

## Title, names, and values

- Set `title` to the docs site category and the component name, in sentence case (`'Inputs & forms/Radio'`), so the Storybook sidebar matches the docs site.
- Name a story after the case it shows: `WithCloseButton`, `Dismissible`, `AriaLabelOnly`. A prop value that is the component's default makes a poor name; Toggle's `Medium` became `AriaLabelOnly` once it was clear the story's real case was a toggle named only by `ariaLabel`.
- Docs pages embed a story by its file and export name, so renaming or removing an export breaks every page that points at it, and the docs build fails. Search `packages/gamut-docs` for `story="<OldName>"` first. Changing the meta's `title` doesn't break embeds.
- Use concrete values a reader would really see: a badge says `Beta`, a label says **Save changes**, a boolean is `isModalOpen`. Placeholder names like `foo`, `bar`, or `isBar` make the reader translate before they can evaluate, and make the copied snippet worse.
- `.vscode/stories.code-snippets` has a `component-story` scaffold for the file skeleton. Mention it to a human writing stories by hand.

## Known gaps

Open items to know about when auditing; don't paper over them with per-component stories.

- **Dark-mode and Codecademy-theme a11y.** Stories render in the default color mode and theme, so axe checks dark mode and the Codecademy theme only through a component's a11y grids. Until a component has its grids, those combinations go unchecked. Add the grids rather than a `DarkMode` story or a second test run.
- **Unrendered variant values.** Some values no story renders since the single-prop removals: Toggle `sm`, `labelSide: 'start'`, and disabled plus checked; Checkbox multiline; Disclosure `hasBorder: false`; Popover `animation: 'fade'`; DatePicker `inputSize: 'sm'`; ContentContainer `wide`. Each is covered once its component has a11y grids; remove it from this list then.

## Auditing a story file

1. Read every story and its `play`, and sort each into the table in [Which stories to write](#which-stories-to-write). A story with a meaningful `play` whose render shows readers nothing new gets the `test-only` tag rather than a fold. Flag possible pattern stories for the user rather than proposing to fold them.
2. For each story you'd remove or fold, apply the three checks in [Removing or folding a story](#removing-or-folding-a-story), and name where each assertion goes.
3. Check the playground: first in the file, spreads `args`, every control changes what renders.
4. Check that every value of every variant union renders in the component's a11y grids.

The audit is done when every story is accounted for as keep, `test-only`, fold (with its target), or remove, every variant value renders in the a11y grids, and no `play` assertion or docs embed is left without a home.
