import { createTheme, gamutTheme } from '@skillsoft/gamut-styles';

export const theme = createTheme(gamutTheme)
  .addColors({
    'surface-base': '#1e1e1e',
    'surface-hover': '#333333',
  })
  .addColorModes('dark', {
    dark: {
      text: { /* color-roles: 'white' is an old palette color with no role of its own, used as the `text._` theme color. In the component map: Toggle's On variant, Knob slot: surface-raised; Toggle's Off variant, Knob slot: surface-raised. Pick the role for its job: the Color system page in the Gamut docs, “Pick a role by its job”, or the component map in @skillsoft/gamut-codemods (dist/presets/color-roles/componentMap.js). */ _: 'white', /* color-roles: 'beige' is an old palette color with no role of its own, used as the `text.accent` theme color. Pick the role for its job: the Color system page in the Gamut docs, “Pick a role by its job”, or the component map in @skillsoft/gamut-codemods (dist/presets/color-roles/componentMap.js). */ accent: 'beige' },
      background: { _: 'surface-base', /* color-roles: 'yellow-900' is an old palette color with no role of its own, used as the `background.warning` theme color. Pick the role for its job: the Color system page in the Gamut docs, “Pick a role by its job”, or the component map in @skillsoft/gamut-codemods (dist/presets/color-roles/componentMap.js). */ warning: 'yellow-900' },
      secondary: { hover: 'surface-hover', /* color-roles: 'not-a-name' isn't a color role or a known old color name, so the codemod doesn't map it. Pick the role for its job: the Color system page in the Gamut docs, “Pick a role by its job”, or the component map in @skillsoft/gamut-codemods (dist/presets/color-roles/componentMap.js). Then delete this comment. */ bogus: 'not-a-name' },
    },
  })
  .addScale('borders', ({ colors }) => ({
    1: `1px solid ${/* color-roles: 'border-primary' splits into border-default | border-subtle. A border that carries meaning (field outline, control stroke, a container that needs an edge to be seen) is `border-default`. A border that only decorates or backs up a shadow (card hairline, table rule, the edge of a menu, popover, toast or dialog) is `border-subtle`. */ colors['border-primary']}`,
    2: `2px solid ${colors['text-subtle']}`,
  }));
