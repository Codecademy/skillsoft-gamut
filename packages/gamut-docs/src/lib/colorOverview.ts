/*
 * What the Color overview's visuals draw, from the token data in
 * `colorTokens.ts`, so the page changes when the tokens do.
 */
import type { ColorValue, Mode, RoleModeValue } from './colorTokens';
import {
  darkModePair,
  GRADES,
  PALETTE_COLORS,
  PALETTE_GRID,
  roleContrast,
  ROLES,
} from './colorTokens';

const TOKENS_PAGE = `${import.meta.env.BASE_URL.replace(
  /\/$/,
  ''
)}/foundations/color/tokens/`;

/* A token's row or swatch on the Tokens tab, or a heading there. */
export const tokenHref = (anchor: string) => `${TOKENS_PAGE}#${anchor}`;

/* `primary-800` for `palette-primary-800`, as on the Tokens tab. */
export const shortName = (token: string) => token.replace(/^palette-/, '');

export const paletteColorNamed = (token: string) => {
  const color = PALETTE_COLORS.find((p) => p.token === token);
  if (!color) throw new Error(`No palette color named ${token}`);
  return color;
};

export const roleNamed = (token: string) => {
  const role = ROLES.find((r) => r.token === token);
  if (!role) throw new Error(`No role named ${token}`);
  return role;
};

/* The roles in the example card, from its top to its bottom. */
export const CARD_ROLES = [
  { token: 'surface-raised', part: 'Background' },
  { token: 'text-default', part: 'Title' },
  { token: 'text-subtle', part: 'Helper text' },
  { token: 'action-primary', part: 'Button' },
  { token: 'border-subtle', part: 'Edge' },
].map(({ token, part }) => {
  const { light, dark }: Record<Mode, RoleModeValue> = roleNamed(token);
  return { token, part, light, dark };
});

export const familyRamp = (family: string) => {
  const row = PALETTE_GRID.find((r) => r.family === family);
  if (!row) throw new Error(`No color family named ${family}`);
  return row.colors;
};

/* A light mode ramp over the dark mode pair of each of its colors. */
export const mirroredRamp = (family: string) => {
  const dark = GRADES.map((grade) =>
    paletteColorNamed(darkModePair(family, grade))
  );
  return { light: familyRamp(family), dark };
};

/* A grade's lightness, and the gray left when its chroma is removed. Every
   family has the same lightness at a grade, so any family gives the same
   answer. */
export const lightnessAt = (grade: number) => {
  const { oklch } = paletteColorNamed(`palette-primary-${grade}`);
  const [lightness] = oklch.replace('oklch(', '').split(' ');
  return {
    gray: `oklch(${lightness} 0 0)`,
    percent: `${Math.round(Number(lightness) * 100)}%`,
  };
};

/* A role measured on one surface it's held to, as the Tokens tab shows it. */
export const measuredOn = (token: string, surface: string, mode: Mode) => {
  const report = roleContrast(roleNamed(token), mode).find(({ pairs }) =>
    pairs.some((pair) => pair.token === surface)
  );
  const pair = report?.pairs.find((p) => p.token === surface);
  if (!report?.floor || !pair)
    throw new Error(`${token} isn't measured on ${surface}`);
  return { ...pair, floor: report.floor };
};

/*
 * How a color looks with a color-vision deficiency, from Machado, Oliveira and
 * Fernandes (2009) at full severity. The matrices apply to linear light, so
 * each channel is converted first. (culori's filters skip that step, so their
 * results differ.)
 */
const DEFICIENCIES = {
  deuteranopia: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritanopia: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};

const toLinear = (channel: number) =>
  channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;

const fromLinear = (light: number) =>
  light <= 0.0031308 ? light * 12.92 : 1.055 * light ** (1 / 2.4) - 0.055;

export const withDeficiency = (
  deficiency: keyof typeof DEFICIENCIES,
  { srgb }: Pick<ColorValue, 'srgb'>
) => {
  const rgb = [1, 3, 5].map((i) =>
    toLinear(parseInt(srgb.slice(i, i + 2), 16) / 255)
  );
  const channels = DEFICIENCIES[deficiency].map((row) => {
    const sum = row.reduce((total, share, i) => total + share * rgb[i], 0);
    return Math.round(255 * fromLinear(Math.min(1, Math.max(0, sum))));
  });
  return `#${channels.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
};

/*
 * The card's text and button as the palette colors their roles point to in
 * light mode, for a card that doesn't change with the mode.
 */
const paletteVariable = (token: string) =>
  `var(--color-${roleNamed(token).light.ref})`;

export const FIXED_CARD_STYLE = [
  `--card-title: ${paletteVariable('text-default')}`,
  `--card-helper: ${paletteVariable('text-subtle')}`,
  `--card-button: ${paletteVariable('action-primary')}`,
  `--card-label: ${paletteVariable('text-inverse')}`,
].join('; ');
