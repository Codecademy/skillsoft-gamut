import fs from 'node:fs';

import type { Leftover } from '../../lib/leftovers';
import { walk } from '../../lib/leftovers';
import type { Preset } from '../../lib/types';
import { colorRoles } from '../../migrations/color-roles';
import { colorRolesRefresh } from '../../migrations/color-roles-refresh';
import { LEGACY_PHRASE } from '../../migrations/color-roles-refresh/refresh';
import { pluginFlags } from '../../migrations/color-roles-plugin-flags';
import { colorRolesStylesheets } from '../../migrations/color-roles-stylesheets';
import { colorRolesThemes } from '../../migrations/color-roles-themes';
import type { ColorRolesManifest } from './manifest';
import { manifest } from './manifest';

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/*
  A quoted old name, one read off `theme.colors` (also through a binding,
  `const c = theme.colors`) or `theme.modes` or through `getColorValue`, an
  old `--color-*` variable, a color prop built from a template with an
  interpolation (a runtime name the codemod warns about), a component whose
  props or look changed (components.ts), an old theme name, or a
  GamutProvider passing the default theme.
*/
const OLD_NAMES = new RegExp(
  `['"\`](?:${[...Object.keys(manifest.aliases), ...manifest.oldPalette]
    .map(escape)
    .join(
      '|'
    )})['"\`]|colors\\.[A-Za-z]|\\.modes\\b|\\b(?:_?getColorValue|useColorModes)\\b|--color-[A-Za-z0-9]|\\blxStudio(?:BorderRadii|Colors|Palette)\\b|\\btheme\\b(?=[^;]*from\\s*['"][^'"]*gamut-styles)|\\b(?:Card|Tabs|ProgressBar|Alert)\\b|${
    LEGACY_PHRASE.source
  }|\\b(?:percipio|core|admin|platform|lxStudio|Percipio|Core|Admin|Platform|LxStudio)Theme(?:Shape)?\\b|theme=\\{\\s*gamutTheme\\s*\\}|\\.colors\\b|\\badd(?:Colors|ColorModes)\\(|\\b(?:bg|color|textColor|borderColor\\w*)=\\{\\s*\`[^\`]*\\$\\{`
);

/* Source files, and the stylesheets color-roles-stylesheets rewrites. */
const SOURCE = /\.(m?[jt]sx?|c[jt]s|css|scss|less)$/;

export const colorRolesPreset: Preset<ColorRolesManifest> = {
  name: 'color-roles',
  description:
    'Move Gamut color names onto the roles of the generated color system.',
  manifest,
  mentions: (source) => OLD_NAMES.test(source),
  /* Every name the run marked for a person and nobody has resolved yet. */
  leftovers(roots) {
    const hits: Leftover[] = [];
    for (const root of roots) {
      const files = fs.statSync(root).isDirectory() ? walk(root) : [root];
      for (const file of files) {
        if (!SOURCE.test(file)) continue;
        fs.readFileSync(file, 'utf8')
          .split('\n')
          .forEach((text, i) => {
            if (text.includes('color-roles:')) {
              hits.push({ file, line: i + 1, text: text.trim() });
            }
          });
      }
    }
    return hits;
  },
  migrations: [
    colorRolesRefresh,
    colorRoles,
    colorRolesThemes,
    colorRolesStylesheets,
    pluginFlags,
  ],
  checklist: [
    'Run your formatter (prettier --write). The `color-roles:` comments can make lines long.',
    'Type-check. Every name the codemod left in place is still an old name, so it fails until someone picks its role.',
    'Work through the leftovers: each `color-roles:` comment gives the rule for choosing. Replace the name, then delete the comment.',
  ],
  conditionalChecklist: {
    'color-roles:theme-export':
      '`theme` was the Core theme, so it now imports `codecademyTheme` under the same name. Where the app should have the Skillsoft look, import `gamutTheme` instead.',
    'color-roles:removed-exports':
      'lxStudioBorderRadii, lxStudioColors and lxStudioPalette were removed with lxStudioTheme. Each warning names its gamutTheme equivalent: `borderRadii` for the radii, and a color role for the colors. The warnings say where each is used.',
    'color-roles:lookups':
      "A color name is read from an object the codemod can't tell is Gamut's theme. If it is, the name has to change; the warnings say where.",
    'color-roles:plugin-flags':
      '`gamut plugin install` and `update` no longer take --theme or --force. Their flags were removed from the command line, and the warnings say what was dropped.',
    'color-roles:manual':
      'Some names are splits, retirements or pending (see the warnings). Splits need the role for where the color is used; retired names have a rule instead of a role; pending names wait for a system that doesn’t exist yet. Shadows split onto `shadow-key` and `shadow-ambient`, the two layers every elevation shadow draws.',
    'color-roles:stylesheets':
      'Stylesheets used old `--color-*` variables. Renames are done; the type check can’t see stylesheets, so the leftovers report below is the only list of what’s left. Indented-syntax .sass files aren’t rewritten: search them for `--color-` by hand.',
    'color-roles:themes':
      "Old theme names moved: `coreTheme`, `platformTheme` and `adminTheme` → `codecademyTheme`, and `percipioTheme` and `lxStudioTheme` → `gamutTheme`. Old theme types became `GamutTheme`, which types every theme, and `GamutProvider` no longer passes `theme={gamutTheme}`, the default. Core, platform and admin apps now get old core's hard-offset shadows, and percipio and lxStudio apps the Gamut theme's fonts and shadows: check them.",
    'color-roles:mode-flip':
      'Some components used a variant that forced dark mode: Card `navy` and `hyper`, Tabs `block`, ProgressBar `blue`. They follow the page now, so they render light. Where one should stay dark, wrap it in `<ColorMode mode="dark">`, then delete the comment.',
    'color-roles:alert':
      'Alert’s `general`, `success` and `error` fills are light tints now (they were saturated blue, green and red), so an Alert’s content renders in light mode. Check any children that set their own colors, like white text.',
    'color-roles:platform-dark':
      '`platformTheme` started in dark mode and `codecademyTheme` starts light. Each GamutProvider that passed it has a comment on its `theme={codecademyTheme}`: wrap the app in `<ColorMode mode="dark">` where it should stay dark, then delete the comment.',
    'color-roles:outside-gamut':
      'Some color names sat where the codemod can’t tell Gamut reads them: `color` or `borderColor` on a component that isn’t imported from Gamut, or in an object outside `css()`, `variant()` and `states()`. They’re warnings only, since they could be CSS colors. Change the ones that reach a Gamut component.',
    'color-roles:palette-default':
      'Some old palette colors were replaced by the defaults in presets/color-roles/decisions.ts: red becomes an error role, green a success role, white a surface or ink, and navy the nearest one by brightness. Check each one in context. A red button fill should be `action-danger`, not `surface-error`.',
    'color-roles:palette':
      'Some code uses old palette colors (navy, hyper-500, …) directly. No role replaces them by name. Pick each one for its job: the Color system page in the Gamut docs, “Pick a role by its job”, or the component map in @skillsoft/gamut-codemods (dist/presets/color-roles/componentMap.js).',
    'color-roles:runtime':
      'Some color names are built at runtime, like `${variant}-hover`. The codemod can’t see their values; check each name the template can produce.',
  },
};
