# @skillsoft/gamut-codemods

Codemods for moving a repo onto `@skillsoft/gamut` and between its releases.

## Presets

Each preset is one upgrade. Run them in order if you're more than one behind.

| Preset               | What it's for                                                                                                                           |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `scope-swap`         | Moving from `@codecademy/gamut*` to `@skillsoft/gamut*`                                                                                 |
| `color-roles`        | Moving Gamut color names onto the generated color system's roles                                                                        |
| `size-and-alignment` | Size values move to `sm` / `md` / `lg`, Select's `sizeVariant` becomes `size`, and left / right alignment values become `start` / `end` |

`npx @skillsoft/gamut-codemods list` shows every preset and the migrations inside it.

The `gamut-migration` agent skill in [`@skillsoft/gamut-agent-tools`](../gamut-agent-tools/README.md) runs the steps every preset shares. Presets with a skill have one for what they report and what they leave for a person: `gamut-scope-swap` and `gamut-color-roles`. Read it alongside the preset's section here. `size-and-alignment` has no skill yet.

## Running size-and-alignment

Run it on code that already imports `@skillsoft/gamut`. Consumers still on `@codecademy/gamut` run `scope-swap` first.

```sh
# Preview without writing anything
npx @skillsoft/gamut-codemods size-and-alignment . --dry

# Run it
npx @skillsoft/gamut-codemods size-and-alignment .
```

It rewrites JSX attributes on the components listed in `src/presets/size-and-alignment/manifest.ts`, and only when the component is imported from `@skillsoft/gamut`. A local component with the same name, or the same prop on a component that isn't listed (ContentContainer's `size`, for example), is left alone. Aliased imports work.

- **Sizes:** `size` on Button, Input, Toggle, SelectDropdown, ProgressBar, Badge, Modal, Dialog, and DatePicker's `inputSize`, plus `labelSize` on FormGroup and ConnectedFormGroup, and `size` on FormGroupLabel. Old values map to the new scale.
- **Select:** `sizeVariant` is renamed to `size`, with `small` → `sm` and `base` → `md`.
- **Alignment:** `left` / `right` become `start` / `end` for `iconPosition`, `buttonPlacement`, `alignContentContainer`, `openFrom`, `menuAlignment`, Popover `align` and `beak`, Coachmark `beak`, and GridForm `layout`. Tip and PopoverContainer `alignment` values like `top-left` and `left-center` map to their `start` / `end` forms.

Only string literals are converted, as `prop="old"` or `prop={'old'}`. Any other expression for a prop that has values to convert gets a warning, so check it by hand.

Not covered, so check these by hand: values in object literals (such as DataList column `justify`), `textAlign` on `Text`, `position` on GridForm fields, and any prop read from a variable.

## Running scope-swap

Start from a clean working tree. The codemod won't write into uncommitted changes (pass `--force` to override), so `git checkout .` always undoes a run.

Pass `--target` with the version to pin the new `@skillsoft/*` packages to: a range such as `^0.0.1`, or `commit:<sha>` for the pkg.pr.new preview of a commit (see [Trying it against a preview build](#trying-it-against-a-preview-build)). A real run that adds them refuses to write without it. Without `--target`, a dry run shows the manifest's default pin.

```sh
# Preview without writing anything
npx @skillsoft/gamut-codemods scope-swap . --dry --target=^0.0.1

# Run it
npx @skillsoft/gamut-codemods scope-swap . --target=^0.0.1

# Run it against a preview build
npx @skillsoft/gamut-codemods scope-swap . --target=commit:2141c94e20ffb9ecf7bb4e3a6aabf1be3b281c69

# Run only some migrations
npx @skillsoft/gamut-codemods scope-swap . --target=^0.0.1 --only=moved-exports,scope-rename
```

The codemod walks every path it's given, apart from build output and caches, and has no exclude option. In a repo with folders that must not change (stubs, scripts, generated output), pass the source folders instead of `.`, for example `npx @skillsoft/gamut-codemods color-roles src app`.

A run ends with three things:

1. **Warnings**, prefixed with the migration name, e.g. `[moved-exports] src/Player.test.tsx:12 mock of '@codecademy/gamut' stubs Video/VideoProps`. Each one says what to do.
2. **Leftovers**: every line that still names an old package. These are for you to fix: jest `moduleNameMapper` regexes, tsconfig `paths`, flat ESLint configs, comments, and docs.
3. **Next steps**, built from what actually happened in the run.

### Trying it against a preview build

Every skillsoft-gamut pull request publishes installable previews through pkg.pr.new. To test a migration against one:

1. Get the PR head's full commit SHA: `gh pr view <n> --json headRefOid --jq .headRefOid`.
2. Run the codemod with `--target=commit:<sha>`, where `<sha>` is the full 40-character PR head (`gh pr view <n> --json headRefOid`). A short SHA is rejected. It pins each `@skillsoft/*` package to `https://pkg.pr.new/Codecademy/skillsoft-gamut/<pkg>@<sha>`, the same URL the previews use for each other, so yarn installs one copy of each package. The codemod keeps any `@skillsoft/*` entry that's already there, so you can still pin by hand if you need to.

Don't pin the PR-number tarball (`@<pr>.tgz`). Its URL is a different string from the one the previews depend on, so yarn installs a second copy of `gamut-styles`, `variance`, and the rest under `@skillsoft/gamut/node_modules`. The codemod rejects `pr:<n>` for this reason.

Published releases don't need any of this. The packages share one version through the changesets `fixed` group, so their dependencies on each other line up.

3. Commit, then run the codemod (or pass `--force`).

### What scope-swap changes

| Migration                  | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `deep-imports`             | `@codecademy/gamut/dist/PopoverContainer/types` → `@codecademy/gamut`, and the rest of the promoted deep imports. Menu's `List*` and SelectDropdown's `IconOption` component were renamed on the way to the root.                                                                                                                                                                                                                                                                                                                          |
| `moved-exports`            | Moves `Video` and `VideoProps` off the root import onto `/Video`. Warns on namespace imports, `export *`, and mocks that stub `Video`.                                                                                                                                                                                                                                                                                                                                                                                                     |
| `markdown-video-overrides` | Markdown no longer renders `<iframe>` and `<video>` through `Video` by default. Adds `iframeOverride` / `videoOverride` to each `<Markdown>` that didn't skip them, importing `Iframe` and `MarkdownVideo` from `/Video`. Drops the removed `skipDefaultOverrides.iframe` / `.video` keys, writing `iframeOverride={undefined}` where they were `true`. Warns on a `skipDefaultOverrides` it can't read. Skipped when every `@codecademy/gamut` range in the repo is already 74.0.0 or newer, since that release made the change upstream. |
| `mf-shared`                | Replaces `@codecademy/gamut-kit` in Module Federation `shared` config with the packages it bundled. Gamut becomes a real singleton, so test the host and remotes together.                                                                                                                                                                                                                                                                                                                                                                 |
| `eslint-comments`          | `// eslint-disable-next-line gamut/x` → `@skillsoft/gamut/x`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `scope-rename`             | Every `@codecademy/gamut*` module string becomes `@skillsoft/gamut*`: imports, exports, `require`, `import()`, `jest.mock`/`vi.mock`, `declare module`, and `import('x').T`. Also exact package-name strings elsewhere, like `transpilePackages`, with one warning per file, and package names in comments (`/dist` paths and removed packages are left for the leftovers).                                                                                                                                                                |
| `package-json`             | Renames dependencies and sets their versions. A new package that's already listed keeps its value (a preview URL, say), and a `*` peer range stays `*`. It also adds the peers the new packages need and don't install: `@vidstack/react` and `react-player`, only when the app imports `Video` from gamut and doesn't list the peer. It doesn't add `stylis`: `@emotion/cache` brings its own copy, and a second root copy can break emotion's style inserts. Replaces `@codecademy/gamut-kit` with the individual packages.              |
| `eslint-config`            | `.eslintrc` / `.eslintrc.json`: plugin name, `plugin:` extends, and rule keys.                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `mdx-imports`              | Runs the migrations above over `import`/`export` statements in `.mdx` files. Fenced code blocks are left alone.                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `yarnrc`                   | `.yarnrc.yml` list items, like `npmPreapprovedPackages`: renames old package names, or drops them if a glob like `'@skillsoft/*'` already covers the new one.                                                                                                                                                                                                                                                                                                                                                                              |
| `tsconfig-dom`             | Report only. Warns about `tsconfig` files whose `lib` has no `"dom"`, since Video used to supply the DOM types through the root import.                                                                                                                                                                                                                                                                                                                                                                                                    |
| `next-config`              | Report only. Warns about `experimental.esmExternals: false` in `next.config.*`, which breaks default imports from Gamut's `.mjs` files when Next collects page data.                                                                                                                                                                                                                                                                                                                                                                       |

### Known limits

- The codemod doesn't change how Gamut loads at runtime. Next.js apps with `experimental.esmExternals: false` can fail at build or prerender on `@emotion/*` or `react-select` default imports, with errors like `Element type is invalid ... got: object` or `c(...) is not a function`. `next-config` warns about the flag; remove it, along with any `@emotion/*` aliases that were working around it.
- Flat ESLint configs (`eslint.config.*`) and `.eslintrc.js` aren't rewritten. In a flat config the rule prefix is whatever key you register the plugin under, so renaming rule keys blindly would break it. They show up in the leftovers.
- Every file is parsed with the `tsx` parser, so Flow-typed JS won't parse. A file the parser rejects is reported as an error and left as is, and the run exits 1. Generated `.d.ts` files can hit this: Babel rejects `export { x as y }` of a `let` inside `declare module`.
- Build output and caches (`node_modules`, `dist`, `build`, `coverage`, `.next`, `.nx`, `tmp`) are never read, so minified bundles don't reach the parser.
- The leftovers report uses regex, not an AST, so expect some false positives.

## Running color-roles

```sh
npx @skillsoft/gamut-codemods color-roles . --dry
npx @skillsoft/gamut-codemods color-roles .
```

It maps today's color names (`text`, `primary`, `background-current`, …) onto the roles of the generated color system, using design's migration map (`aliases.ts`, generated from `src/migration.ts` in `@skillsoft/gamut-system`).

| Design's kind     | What the codemod does                                                                                                                                                                                                                                                                                         |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rename, merge     | Replaces the name: `bg="background-primary"` → `bg="surface-default"`, `theme.colors.text` → `theme.colors['text-default']`                                                                                                                                                                                   |
| Split             | Leaves the name and puts `/* color-roles: 'background' splits into surface-raised \| surface-default. <rule> */` in front of it                                                                                                                                                                               |
| Retire, pending   | The same, with design's rule for what to do instead                                                                                                                                                                                                                                                           |
| Old palette color | Takes a default role when its use is known (`decisions.ts`): `bg="red-500"` → `surface-error`, `color: ${theme.colors.hyper}` → `action-primary`. Otherwise marks the site with a `color-roles:` comment and warns, naming the use. Dark navy fills and other names design hasn't mapped always need a person |

A name left in place is still an old name, so it fails the type check until someone picks its role. The leftovers report lists every `color-roles:` comment still in the code; delete each one once its name is resolved.

The renames can make a line longer than your formatter's limit (`coreTheme` → `codecademyTheme` adds 6 characters). The codemod doesn't format the files it changes, so run your formatter on them afterwards, for example `npx prettier --write <changed files>`.

It looks for color names where a color goes: the color props (`color`, `textColor`, `bg`, `borderColor`, `borderColor{X,Y,Left,Right,Top,Bottom}`, and BarChart's `styleConfig` color keys) on Gamut components and in Gamut's style helpers (`css()`, `variant()`, `states()`), including ternaries, `&&`, and responsive objects and arrays; `theme.colors.x` and `theme.colors['x']`, also through `props.theme`, `useTheme()`, a variable holding `theme.colors`, or `colors` destructured from the theme; a mode's colors (`theme.modes.dark.x`, `modes[mode]['x']`, and the active colors and modes from `useColorModes()`); keys destructured from any of those; `getColorValue('x')` from `useColorModes()` and `theme._getColorValue('x')`; `themed('colors.x')`; and `var(--color-x)` in strings. `variant="primary"` and other strings that only look like color names are left alone.

It only rewrites a color prop where Gamut reads it. A component counts as Gamut's when it's imported from a Gamut package (any subpath, so `@skillsoft/gamut/dist/Card` too) or is a `styled()` wrapper of one in the same file.

- HTML and SVG elements, `style`, `css` and `sx` props, other libraries' components (MUI's `<Button color="primary">`) and their style calls (Emotion's `css()`) are left alone.
- A component from a relative import or defined in the file, and an object that isn't passed anywhere, are only partly rewritten. Gamut-only keys (`bg`, `textColor`, `borderColorX`, …) are rewritten, since nothing else reads them. `color` and `borderColor` could be CSS colors, so they only get a warning.

Some component props changed values too (`presets/color-roles/components.ts`):

- Card's `variant` moves onto design's two: `white`, `beige` and `navy` become `default`; `yellow` and `hyper` become `brand`.
- Variants that used to force dark mode now follow the page, so they render light. Card `navy` and `hyper`, Tabs `block`, and ProgressBar `blue` each get a `color-roles:` comment that says how to keep them dark: `<ColorMode mode="dark">`.
- ProgressBar's `variant` prop is removed, so the codemod deletes it. A `blue` bar's comment takes its place. A `variant` set from an expression is left with a warning.
- A variant set from a variable gets a warning listing the values that changed.
- An Alert anywhere adds a checklist item. Its `general`, `success` and `error` fills are light tints now, so custom children with light text need a look.

Platform's code-editor colors (`editor-keyword`, `editor-ui-background`, …) are retired. No role replaces them, so every use gets a comment, stylesheets included. `lxStudioPalette` is removed. When nothing else in a file uses its import, the import goes, and each `...lxStudioPalette` spread is removed with a `color-roles:` comment in its place. Theme values that named its colors need a role, which the comment says. `lxStudioColors` and `lxStudioBorderRadii` keep their import and warn, because someone has to pick each replacement.

Old themes move to the themes that replace them: `coreTheme`, `platformTheme` and `adminTheme` to `codecademyTheme`, and `percipioTheme` and `lxStudioTheme` to `gamutTheme`. A `<GamutProvider theme={platformTheme}>` becomes `theme={codecademyTheme}` with a comment: `platformTheme` started in dark mode, and `codecademyTheme` starts light.

For an old palette color, the use comes from the prop (`bg` is a fill), the style key (`backgroundColor`), or the CSS property in a template (`border: 1px solid ${…}` is a border). A color inside a function (`linear-gradient(…)`, `rgba(…)`) or under a property that isn't a fill, text or border (`box-shadow`, `fill`) has no known use, so it gets a comment.

Limits:

- A name held in a variable before it reaches a color prop (`const bg = 'background'`) isn't seen.
- Card, Tabs and ProgressBar variants spread in from an object (`{...cardProps}`) aren't seen.
- Names built at runtime (`` `${variant}-hover` ``) only warn.
- MDX bodies aren't rewritten.

On gamut's own source (branch `cass-color-brands`), a run changes 60 files and 273 lines, warns 171 times (about 120 splits, retirements and pending names, 50 old palette colors, 3 runtime names), and takes the type errors from 284 to 145. A second run changes nothing.

## Contributing

### How it's put together

```
src/
  presets/
    index.ts                 # every preset the CLI can run
    <preset>/
      index.ts               # ordered migrations + next-steps checklist
      manifest.ts            # the data: what changed in this release
  migrations/<name>/
    index.ts                 # a reusable migration
    __testfixtures__/        # <case>.input.<ext>, .output.<ext>, optional .warnings.json
  lib/                       # shared types, module-string finder, leftovers, git guard
  transform.ts               # jscodeshift entry point
  cli.ts, bin.ts
```

Two rules hold it together:

- **Manifests hold the data; migrations hold the code.** Most Gamut changes need a manifest row and a fixture, not a new migration.
- **Manifests use the old package names.** In `scope-swap`, `scope-rename` runs last and swaps the scope, so nothing before it needs to know the new one.

### Three kinds of migration

- **`splice`** (the default choice): uses the AST to find ranges, then edits the original text by offset. Use it for anything that swaps one string for another. recast never prints the file, so nothing else in it moves.
- **`ast`**: mutates the AST, and recast prints the file. Only for structural rewrites like splitting an import. recast can reprint more than you changed: mutating one string literal in a semicolon-less file added semicolons and changed JSX text whitespace in neighbouring statements. Presets must list every `ast` migration before any `splice` one, and `validatePreset` enforces it.
- **`file`**: gets raw text for files its `appliesTo()` accepts (package.json, .eslintrc).

### Changing a preset's manifest

1. Add the row to `src/presets/<preset>/manifest.ts`.
2. Add a fixture pair under the migration that handles it, e.g. `src/migrations/moved-exports/__testfixtures__/my-case.input.tsx` and `.output.tsx`.
3. If it should warn, add `my-case.warnings.json`: a list of substrings that must appear in the warnings.
4. `yarn test`, or `yarn vitest run --project=node packages/gamut-codemods` once the packages are built.

`manifest.test.ts` type-checks every export a manifest points at against the built packages, so a row can't promise an export that doesn't exist.

### Regenerating the color-roles data

`src/presets/color-roles/aliases.ts` is generated from design's migration map, `packages/gamut-system/src/migration.ts` (`TOKEN_MAP`) and `src/roles.ts` (`ROLES`). Its rename, merge, split and retire rows become aliases. Regenerate it when the map changes:

```sh
../../node_modules/.bin/jiti scripts/gen-color-roles.ts
npx prettier --write src/presets/color-roles/aliases.ts
```

Don't edit `aliases.ts` by hand. `old-palette.json` is a one-time snapshot of the old themes' palette names. Those themes are gone from gamut-styles, so the generator can't rebuild it. `components.ts`, `decisions.ts`, `added.ts` and `retired.ts` are hand-written.

### Adding a migration

1. Create `src/migrations/<name>/index.ts` exporting an `AstMigration`, `SpliceMigration`, or `FileMigration` (see `src/lib/types.ts`).
2. Add it to the presets that need it. In `scope-swap`, put it before `scope-rename` if it matches on old names.
3. Add fixtures. They're picked up automatically, and every source migration is also checked for idempotence.
4. If you find a new place a module name can appear, teach `lib/module-strings.ts` rather than special-casing it.
5. If it leaves follow-up work, call `note('<key>')` and add the key to the preset's `conditionalChecklist`.

### Adding a preset

Create `src/presets/<name>/` with a manifest and an `index.ts`, register it in `src/presets/index.ts`, and reuse migrations from `src/migrations`.

Then document it: add a `gamut-<name>` skill under `packages/gamut-agent-tools/skills/`, and a row for it in the Presets table of the `gamut-migration` skill (`packages/gamut-agent-tools/skills/gamut-migration/SKILL.md`). Add the same preset to the table at the top of this README. The `gamut-migration` skill's "Adding a preset" section lists what to cover.

### recast gotchas already hit

- Rebuild specifiers instead of mutating them. Changing `imported` on `import { List }` drops the alias, because `imported` and `local` share one source range.
- Clone nodes before moving them into a new declaration, or recast's patcher can crash.
- `insertAfter` and `replace(a, b)` copy the gap after the original node, which can leave a stray blank line. `moved-exports.postPrint` closes that specific gap.
