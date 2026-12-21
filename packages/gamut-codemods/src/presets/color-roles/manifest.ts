import { added } from './added';
import { aliases, oldPalette, roles } from './aliases';
import { retired } from './retired';

/*
  color-roles: today's Gamut color names → the roles of the generated color
  system. The rows are design's (aliases.ts, generated); this file holds the
  shape and the props a color can appear in. retired.ts adds the names
  design's map doesn't list.
*/

/*
  - rename / merge: one role replaces the name. Applied.
  - split: one of several roles, depending on where it's used.
  - retire: no role replaces it; `rule` says what to do instead.
  - pending: decided, but its role arrives with a system that doesn't exist
    yet. No row is pending today; shadows became a split.
  The last three need a person; the codemod leaves the name and a comment.
*/
export type ColorKind = 'rename' | 'merge' | 'split' | 'retire' | 'pending';

export interface ColorAlias {
  kind: ColorKind;
  /* Roles, most common first. Empty for some retire and pending rows. */
  to: string[];
  rule: string;
}

export interface ColorRolesManifest {
  aliases: Record<string, ColorAlias>;
  /* Every role of the generated system; alias targets must be among them. */
  roles: string[];
  /* Old palette names (navy, hyper-500, …). No role replaces them by name. */
  oldPalette: string[];
  /*
    Props whose values are color names: gamut-styles variance/config.ts
    `color`, plus BarChart's `styleConfig` keys.
  */
  colorProps: string[];
}

export const manifest: ColorRolesManifest = {
  aliases: { ...aliases, ...retired, ...added },
  roles,
  /* Bare `white` is a Gamut color name, but design's list only has the steps. */
  oldPalette: [...oldPalette, 'white'],
  colorProps: [
    'color',
    'textColor',
    'bg',
    /* Gamut has no `background` prop, so it reaches the DOM as raw CSS. */
    'background',
    'borderColor',
    'borderColorX',
    'borderColorY',
    'borderColorLeft',
    'borderColorRight',
    'borderColorTop',
    'borderColorBottom',
    'seriesOneBarColor',
    'seriesTwoBarColor',
    'seriesOneLabel',
    'seriesTwoLabel',
  ],
};

/* Applied by the codemod, vs. left for a person. */
export const isAutomatic = (alias: ColorAlias) =>
  alias.kind === 'rename' || alias.kind === 'merge';
