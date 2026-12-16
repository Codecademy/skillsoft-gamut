---
'@skillsoft/gamut-codemods': minor
'@skillsoft/gamut-agent-tools': minor
---

Add a `color-roles` preset that moves Gamut color names onto the color system's roles. The component changes it follows are in `color-roles-components` and `color-roles-component-behavior`.

- Renames and merges are applied. Split, retired and pending names stay in place with a `/* color-roles: … */` comment and keep failing the type check until someone picks a role.
- Color props are rewritten only where Gamut reads them: components imported from a Gamut package, `styled()` wrappers of them, and `css()`, `variant()` and `states()`. HTML and SVG elements, `style`, `css` and `sx` props, and other libraries' components are left alone.
- Old palette names and names built at runtime get a warning that says where the color is used, so the review queue is in the source.
- Old `--color-*` CSS variables are renamed in `.css`, `.scss` and `.less` files and in JS strings. The leftovers report lists each stylesheet hit, since the type check can't see them.
- Old theme names move to `codecademyTheme` or `gamutTheme`. `<GamutProvider theme={gamutTheme}>` loses the prop, since it's the default.
- Card, ProgressBar and Tabs variants that changed are renamed, removed or commented.
- The source run skips build output and caches (`.next`, `.nx`, `coverage`, `tmp`).
- Moving an app to a different theme than the codemod picks can surface new type errors, because the themes' spacing scales differ.
- Adds the `gamut-migration` agent skill, which runs the steps every codemod preset shares and points to the preset's skill. Adds `gamut-color-roles`, the skill for this preset. `gamut-scope-swap` is unchanged except for the links to its own files.
- `backdrop` is renamed `shadow-scrim`, in code and in `--color-backdrop` CSS variables.
- `theme` imported from `@skillsoft/gamut-styles` (it was `coreTheme`) becomes `codecademyTheme` under the same local name, so the look stays Codecademy's. A warning says how to get the Skillsoft look.
- `lxStudioBorderRadii`, `lxStudioColors` and `lxStudioPalette` get a warning that names their gamutTheme equivalent: `borderRadii` for the radii, and a color role for the colors.
- `color` names read from an object the codemod can't tell is the theme, like `t.colors['navy']`, get a warning instead of being left silently.
- `gamut plugin install` and `update` lose `--theme` and `--force` in scripts, CI config and docs. Their flags are dropped with a warning.
