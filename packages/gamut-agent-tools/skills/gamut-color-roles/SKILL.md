---
name: gamut-color-roles
description: Use this skill when running the @skillsoft/gamut-codemods color-roles preset to move Gamut color names onto color roles, or when triaging its warnings and color-roles comments (splits, retired and pending names, palette defaults, theme values that name palette colors after a lxStudioPalette spread, dark navy fills, hyper, yellow, blue-500, mode flips, Alert, outside-Gamut colors, theme names). Run scope-swap first. Not for day-to-day color usage (see gamut-color-mode) or for building new UI.
---

# Gamut Color Roles

Help an app move Gamut color names onto color roles with the `color-roles` preset. Run the shared Workflow in the `gamut-migration` skill (preview, clean-tree check, then the run), and run `scope-swap` first.

`color-roles` moves Gamut color names onto the roles of the generated color system. Run it after `scope-swap`. Preview first with `--dry`, as the shared Workflow says.

```sh
npx @skillsoft/gamut-codemods color-roles . --dry
```

What it rewrites: renamed and merged color names in the color props of Gamut components and Gamut's style helpers (`css()`, `variant()`, `states()`), `theme.colors.x`, a mode's colors (`theme.modes.dark.x`, `useColorModes()`), `getColorValue('x')`, `themed('colors.x')`, and old `--color-*` variables in stylesheets and JS strings. HTML elements, `style` props and other libraries' components are left alone. Renames and merges are applied. Anything else is left for a person, marked with a `color-roles:` comment or listed as a warning.

It skips build output (`node_modules`, `dist`, `build`, `coverage`, `.next`, `.nx`, `tmp`) and generated files (`worker-configuration.d.ts`, `next-env.d.ts`), so don't hand-edit those to make the run pass.

Warnings start with `[color-roles]`, `[color-roles-themes]` or `[color-roles-stylesheets]`. Work through them with these rules:

- **`'name' splits into …`, `is retired`, or `is pending`.** The name stays, so it fails the type check. The `color-roles:` comment gives design's rule. Pick the role that rule names for where the color is used, replace the name, then delete the comment. Don't pick by name alone.
- **Palette defaults (`color-roles:palette-default`).** The codemod replaces some old palette names in color props without a comment, because the use is known from the prop. Red becomes an error role: `surface-error` as a fill, `text-error` for text and borders. Green is the same with success (`surface-success`, `text-success`). White becomes `surface-raised` as a fill, `text-inverse` as text, and `border-subtle` as a border. Beige, old core's page color, becomes `surface-default` as a fill and `text-inverse` as text. Navy takes the nearest role by brightness: `surface-default` or `surface-sunken` for light fills, `text-subtle` or `text-default` for text, `border-*` for borders. The rules are in `presets/color-roles/decisions.ts`.
  Check each one in context. A red button fill should be `action-danger`, not `surface-error`, so that's the one to look at first. A theme lookup or CSS variable gets the same defaults when the CSS property or style key it's the value of says the use (`background-color: ${theme.colors['navy-100']}` becomes `surface-default`); without one, it stays a warning. Navy fills at 400 and darker never get a default.
- **Dark navy fills.** A dark navy fill is a dark area, and no surface is dark on a light page. The codemod maps a fill of `navy` (= navy-800) to `palette-neutral-dark-1000`, `navy-700` to `palette-neutral-dark-900`, and `navy-900` to `palette-neutral-dark-1100`: the closest neutral-dark step to each. These are palette colors, not roles, so check that the surface reads as intended in context. When a `ColorMode mode="dark"` already sits inside the element that paints the fill (a sidebar `aside` with the scope inside it), drop the outer fill and let that scope keep the area dark.- **`is an old palette color with no role of its own`.** No role replaces a palette name, and one name can map to different roles by slot: `navy` is a border in one place and text in another. The `color-roles:` comment says where the name is used (a prop, a `theme.colors` lookup, or a CSS variable). Pick the role for that use from design's component map, `COMPONENTS` in `@skillsoft/gamut-system`'s `src/migration.ts`, then delete the comment.
- **`hyper` and `yellow` (no default yet).** Both stay warnings. They are the old primary and second brand color, so they don't map to a role by name, and the brand decides where they go.
  - `hyper` is the primary. In the light theme it fills primary buttons and marks links and focus. Map it to `action-primary` (with its hover and pressed roles), not to `accent-alt`: `accent-alt` is a second brand color, and it would turn primary buttons into that color.
  - `yellow` is the second brand color. It is the warning feedback color (`surface-warning` and `text-warning`), the dark-mode primary (`action-primary` through the brand's override), and decoration: Gantt tracks, badges, card fills, callouts. Split it by use. Warning goes to the warning roles; decoration goes to `surface-brand` or a `viz-*` series.
  - `accent` and `accent-alt` are palette slots, not roles. No role is named `accent`. A brand sets them, and `surface-brand` and the dark-mode primary read them. Which brand color yellow becomes is a brand decision: Codecademy keeps yellow as its accent, and Skillsoft's accent is a different color. Don't pick the accent color for a brand yourself.
- **`blue-500` and `blue` (partly defaulted).** `blue-500` is admin's light-mode primary (`#1557FF`), and bare `blue` is the same color. The codemod maps their text to `action-primary`, because link and focus text is interactive. Fills and borders stay warnings: they mix interactive uses (selection buttons) with decoration (the Skillsoft family block), and only a person can tell them apart. Map those to `action-primary` when they're interactive, and to `surface-brand` or a `viz-*` series when they're decoration.
  Don't map the theme's blue to the Skillsoft primary by hex. Skillsoft's primary is Sapphire, `#1C50BB`, which is close to LX Studio's and Percipio's primary but not the same as admin's blue.
- **`color name built at runtime`.** The codemod can't see the value. Check every name the template can produce, like `${variant}-hover`.
- **Variants that forced dark mode (`color-roles:mode-flip`).** Card `navy` and `hyper`, Tabs `block`, and ProgressBar `blue` and `yellow` follow the page now, so they render light. Card's values are rewritten (`navy` → `default`, `hyper` → `brand`), and Tabs keeps `block`. If the area should stay dark, wrap it in `<ColorMode mode="dark">` with a comment saying why, then delete the comment the codemod left. Ask the user when you can't tell from the surrounding UI whether it should stay dark. ProgressBar's `variant` prop is removed. The codemod deletes a static `variant`, and warns on a dynamic one, which you delete by hand. `blue` was the only dark-track variant, so a bar that should stay dark needs the `ColorMode` wrapper above. See "Background or ColorMode" below.
- **Alert (`color-roles:alert`).** Alert's `general`, `success` and `error` fills are light tints now, so its content renders in light mode. Check children that set their own colors, like `color="white"` text, and move them onto roles.
- **`isn't tied to Gamut` warnings (`color-roles:outside-gamut`).** A `color` or `borderColor` on a component that isn't imported from Gamut, or in an object outside Gamut's style helpers, could be a CSS color, so the codemod only warns. Follow the value: if it reaches a Gamut component, replace it with the role the warning names; if it's CSS (an `<svg>`, a third-party component), leave it.
- **Code-editor colors.** Platform's `editor-*` colors are retired, with no role. Leave them for the app that draws the editor to define, and tell the user which files use them.
- **Old theme names.** `coreTheme` becomes `codecademyTheme`, its rebuild, and so do `adminTheme` and `platformTheme`, which extended it. `percipioTheme` and `lxStudioTheme` become `gamutTheme`. Every old theme type (`CoreTheme`, `PercipioTheme`, …) becomes `GamutTheme`, which types every theme. That is a type, not a theme to switch to. `<GamutProvider theme={gamutTheme}>` loses the prop, since `gamutTheme` is the default. A provider that passed `platformTheme` gets a `color-roles:` comment on its `theme={codecademyTheme}` (`color-roles:platform-dark`): `platformTheme` started in dark mode and `codecademyTheme` starts light. A platform app that should stay dark wraps its root in `<ColorMode mode="dark">`.
- **`--color-*` in `.css`, `.scss` or `.less`.** The type check can't see stylesheets, so the leftovers report is the only list of what's left. Indented-syntax `.sass` isn't rewritten. Search those by hand for `--color-`.

**Check the theme the app lands on.** An app on core, admin or platform lands on `codecademyTheme`, with old core's hard-offset shadows; an app on lxStudio or percipio lands on `gamutTheme`, with its fonts and shadows. Don't switch it to another theme to make the type check pass. Changing the theme changes the spacing scale: in one repo, numeric `padding` and `border` values failed the type check under `gamutTheme` and passed under `codecademyTheme`. Type-check after any theme change.

Checks before you call it done:

1. Run the formatter. The `color-roles:` comments make lines long.
2. Type-check. Any old name the codemod left still fails until someone picks its role.
3. The leftovers report lists no `color-roles:` comment.
4. A second `--dry` run over the result reports nothing new to change.

Don't:

- Replace a split or palette name with a role you chose by look. Use the rule in the comment, or design's component map.
- Delete a `color-roles:` comment without resolving the name it marks.
- Pass `--force` to get past the clean-tree check.

The codemod's README (`@skillsoft/gamut-codemods`, "Running color-roles") lists the positions it covers and its limits.

## Theme values that name palette colors

A theme that spread `lxStudioPalette` can use its core swatch names as values (`text._: 'white'`, `feedback.error: 'red-300'`). The palette is removed, so those values stop resolving. Each one needs a role for its slot.

- **What the palette was.** `lxStudioPalette` was `{ ...corePalette, ...lxStudioColors }` in gamut-styles, defined in `variables/colors.ts` before commit `4c31e735f` (`feat(gamut-system)!: one tokens.css per theme`). `corePalette` is the core swatches flattened: `beige`, `blue`, `navy`, `green`, `yellow`, `pink`, `red`, `orange`, `hyper`, `gray` and `white`, each with numeric steps (`red-300`, `yellow-900`). `white-100` to `white-700` and `navy-100` to `navy-900` are translucent overlays, not solid colors, so the same name may need a different role in each use.
- **Find the values that depend on it.** Compare the theme's values with the palette's keys. The codemod already marks each palette value with a `color-roles:` comment, so the spread's own marker ("pick a role for each color this chain took from it") is the general pointer, and each value's comment names the theme key.
- **Pick by slot, not by name.** `text._`, `feedback.error` and `background.warning` are different decisions, and one name can fill several slots with different roles. Use design's component map (`COMPONENTS` in `@skillsoft/gamut-system`'s `src/migration.ts`) for each slot. Don't pick by look.
- **The keys are theme slots, not roles.** `border.primary`, `border.tertiary` and `border.disabled` each split into two roles, and the comment says which uses are which. Pick the role most of that key's uses need, then check the uses that differ.
- **Check the theme after the change.** A theme value that resolved to a palette name in one mode may resolve to a role in another. Look at both modes.

## Background or ColorMode

`ColorMode` sets the mode for everything inside it. Use it once, at the top of the app or page, where the mode is decided. Inside that, reach for `Background` for any surface that has its own color.

- **`ColorMode`** sets the mode you pass: `mode="light"`, `"dark"` or `"system"`. It doesn't look at the color behind it. Put it at the highest level, the app or page root, and leave it there. Add a nested `ColorMode` only when a smaller area has to be a different mode from the page around it, like a sidebar that is always dark, and say why in a comment. A nested `ColorMode` takes no `bg`: it switches the mode for its children, and the children paint their own surfaces.
- **`Background`** paints a `bg` color and picks the mode itself, choosing the one with the most contrast against that color. Its children stay readable whatever mode the page is in. Use it for any area that has a color of its own, a dark navy panel or a brand gradient. It takes a palette color (`navy`, `hyper`), not a role. It takes no `mode` prop; that's omitted from its props on purpose.

The rule: an area that paints a color uses `Background` with that `bg`. A wrapper that only changes the mode uses `ColorMode` with no `bg`. `Background` picks the mode from the color, so a dark palette color comes out dark without a wrapper. A role such as `surface-default` is light in light mode, so `<Background bg="surface-default">` on a light page stays light.

## Working through open color decisions

Some palette names have no default, because the right role depends on the theme or the screen. When the user asks you to work through them, do it with them, one decision at a time. Don't pick a role for them.

1. List the open names from the codemod's warnings (`is an old palette color`), grouped by name, with the kind of use (fill, text, border) and a count.
2. For each name, show the uses the way a person can see them: the file, the component, and the prop. Name the candidate roles from the rules in this section, and say which one you'd pick and why.
3. Ask one question per name with the candidate roles as options, and leave room for another role or "keep the warning". Use AskUserQuestion when it's available.
4. Write the answer into `presets/color-roles/decisions.ts` in the codemod, with a comment naming the use it covers. Add a test for it, then run the suite, the type-check and the lint.
5. Record a decision the user made about a theme (which color is the accent, which blue is the primary) in the theme's own file, not in this skill.

Start with the names that have the most sites. Open today: `yellow` (its role depends on the theme), navy fills at 400 to 600 (translucent, so they look different on every surface), the `blue-500` and `blue` fills and borders, and the palette names the rules above don't cover.
