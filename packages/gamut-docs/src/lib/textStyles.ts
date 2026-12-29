/*
 * Gamut's text styles, for the drawings and the token tables on Typography. A
 * text style is a `Text` variant, which sets a size, a weight, and a line height
 * together.
 *
 * TODO (GMT-1893): the sizes and the paragraph styles' names are the ones in the
 * typography proposal, because the tokens don't have them until PR 117 merges.
 * Once it has, read both from Text's variants.
 */
import { theme } from '@skillsoft/gamut-styles';

/* The variants aren't exported from the package, so they're imported by path. */
import type { typographyElementVariants } from '../../../gamut/src/Typography/variants';

export interface TextStyle {
  /* In pixels. */
  size: number;
  /* Below the `sm` breakpoint, when it's different. */
  smallSize?: number;
  /* The names of tokens in the theme. */
  weight: keyof typeof theme.fontWeight;
  lineHeight: keyof typeof theme.lineHeight;
  /* The tag that has this style in `Text` when there's no `variant`. */
  tag?: keyof typeof typographyElementVariants;
}

const largeTitle = { weight: 'title', lineHeight: 'title' } as const;
const title = { weight: 'title', lineHeight: 'spacedTitle' } as const;
const paragraph = { weight: 'base', lineHeight: 'base' } as const;

/* From largest to smallest. */
export const TEXT_STYLES = {
  'title-xxl': { size: 62, smallSize: 50, ...largeTitle, tag: 'h1' },
  'title-xl': { size: 46, smallSize: 42, ...largeTitle, tag: 'h2' },
  'title-lg': { size: 34, ...title, tag: 'h3' },
  'title-md': { size: 28, ...title, tag: 'h4' },
  'title-sm': { size: 24, ...title, tag: 'h5' },
  'title-xs': { size: 20, ...title, tag: 'h6' },
  'p-lg': { size: 18, ...paragraph },
  'p-md': { size: 16, ...paragraph, tag: 'p' },
  'p-sm': { size: 14, ...paragraph, tag: 'small' },
  'p-xs': { size: 12, ...paragraph },
} satisfies Record<string, TextStyle>;

export type TextStyleName = keyof typeof TEXT_STYLES;

export const textStyleNames = Object.keys(TEXT_STYLES) as TextStyleName[];

export interface ScaleRange {
  from: TextStyleName;
  to: TextStyleName;
  ratio: number;
  /* How the page writes the ratio. */
  label: string;
}

/* Each size is the one before it times the ratio, rounded to an even number. A
   range starts at the size where the last one ends. */
export const SCALE_RANGES: ScaleRange[] = [
  { from: 'p-xs', to: 'title-xs', ratio: 1.125, label: '1.125' },
  { from: 'title-xs', to: 'title-lg', ratio: 1.2, label: '1.2' },
  { from: 'title-lg', to: 'title-xxl', ratio: 4 / 3, label: '1.333' },
];

/* A size token's value. */
export const toRem = (size: number) => `${size / 16}rem`;

interface CssOptions {
  /* The size for small screens, for the styles that have one. */
  small?: boolean;
  /* The width in pixels of the screen a drawing stands for. The text scales with
     the drawing, which has to be a size container. */
  screen?: number;
}

/* A text style as CSS, for a `style` attribute. */
export const textStyleCss = (
  name: TextStyleName,
  { small = false, screen }: CssOptions = {}
) => {
  const style: TextStyle = TEXT_STYLES[name];
  const size = (small && style.smallSize) || style.size;
  const fontSize = screen ? `calc(${size} / ${screen} * 100cqi)` : toRem(size);
  const weight = theme.fontWeight[style.weight];
  const lineHeight = theme.lineHeight[style.lineHeight];
  return `font-size: ${fontSize}; font-weight: ${weight}; line-height: ${lineHeight}`;
};

/* The styles for the titles under a page title. Section titles are two styles
   smaller, and the titles inside them are one smaller each time. Under
   `title-xs` they're `p-lg` and then `p-md`, which get the `title` weight. */
export const titleLevels = (page: TextStyleName, count: number) => {
  const start = textStyleNames.indexOf(page) + 2;
  return Array.from({ length: count }, (_, i): TextStyleName => {
    const smallest = textStyleNames.indexOf('p-md');
    return textStyleNames[Math.min(start + i, smallest)];
  });
};
