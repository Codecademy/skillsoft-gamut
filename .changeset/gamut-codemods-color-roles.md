---
'@skillsoft/gamut-codemods': minor
'@skillsoft/gamut-agent-tools': minor
---

Add a `color-roles` preset that moves Gamut color names onto the color system's roles.

- Renames and merges are applied. Split, retired and pending names keep a `/* color-roles: … */` comment and fail the type check until someone picks a role.
- Color props are rewritten only on Gamut components, their `styled()` wrappers, and `css()`, `variant()` and `states()`. HTML, SVG, `style`, `css` and `sx` props, and other libraries' components, are left alone.
- Old palette names and runtime-built names get a warning that says where the color is used.
- Old `--color-*` variables are renamed in `.css`, `.scss` and `.less` files and in JS strings. The leftovers report lists each stylesheet hit.
- Card, ProgressBar and Tabs variants that changed are renamed, removed or commented.
- `backdrop` is renamed `shadow-scrim`, in code and in `--color-backdrop`.
- Old themes move to `codecademyTheme` or `gamutTheme`. `<GamutProvider theme={gamutTheme}>` loses the prop, since it's the default. Moving an app to a different theme can surface type errors, because the spacing scales differ.
- `theme` imported from `@skillsoft/gamut-styles` becomes `codecademyTheme` under the same local name, so the look stays Codecademy's. A warning says how to get the Skillsoft look.
- `lxStudioSuccess`, `lxStudioBgPrimary`, `lxStudioPurple` and `lxStudioPurpleHover` are renamed. `lxStudioBorderRadii` warns and points to `borderRadii`. `lxStudioColors` and `lxStudioPalette` warn to use the color role that plays the same part.
- Color names read from an object the codemod can't identify as the theme, like `t.colors['navy']`, get a warning instead of passing silently.
- `gamut plugin install` and `update` lose `--theme` and `--force` in scripts, CI config and docs. A warning says what was dropped.
- The source run skips build output and caches, such as `.next`, `.nx`, `coverage` and `tmp`.
- Adds the `gamut-color-roles` agent skill. Adds `gamut-migration`, the shared workflow that points to each preset's skill.
