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
- Adds the `gamut-migration` agent skill, which covers every codemod preset and replaces `gamut-scope-swap`.
