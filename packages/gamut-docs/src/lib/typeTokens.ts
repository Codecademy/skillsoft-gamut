/*
 * What Typography > Tokens lists under the text styles. Weights, line heights,
 * and fonts come from the theme, so they change when the tokens do.
 *
 * TODO (GMT-1893): the sizes come from `TEXT_STYLES`, because the theme doesn't
 * have them until PR 117 merges. Once it has, read them from `theme.fontSize`.
 */
import { theme } from '@skillsoft/gamut-styles';

import { TEXT_STYLES, type TextStyle, textStyleNames } from './textStyles';

export interface TypeToken {
  token: string;
  /* The row's anchor, such as `font-size-16`. */
  id: string;
  value: string;
  /* What else the row says, such as the text styles that use the token. */
  text?: string;
}

const px = (size: number) => ({
  token: String(size),
  id: `font-size-${size}`,
  value: `${size / 16}rem`,
});

const styles = textStyleNames.map((name): TextStyle & { name: string } => ({
  name,
  ...TEXT_STYLES[name],
}));

export const fontSizes: TypeToken[] = styles.map(({ name, size }) => ({
  ...px(size),
  text: name,
}));

/* The sizes that two of the styles change to below the `sm` breakpoint. */
export const smallFontSizes: TypeToken[] = styles.flatMap(
  ({ name, smallSize }) => (smallSize ? [{ ...px(smallSize), text: name }] : [])
);

/* A theme scale's entries with the given tokens first, then the rest. */
const inOrder = <T>(scale: Record<string, T>, first: string[]) => {
  const rank = (token: string) =>
    first.includes(token) ? first.indexOf(token) : first.length;
  return Object.entries(scale).sort(([a], [b]) => rank(a) - rank(b));
};

/* Text styles use only the first two weights. */
export const fontWeights: TypeToken[] = inOrder<number>(theme.fontWeight, [
  'base',
  'title',
  'bold',
]).map(([token, value]) => ({
  token,
  id: `font-weight-${token}`,
  value: String(value),
}));

/* The text styles that use a line height. They're next to each other in the scale. */
const styleRange = (key: keyof typeof theme.lineHeight) => {
  const names = styles
    .filter(({ lineHeight }) => lineHeight === key)
    .map(({ name }) => name);
  if (names.length < 2) return names[0];
  const joiner = names.length > 2 ? 'to' : 'and';
  return `${names[0]} ${joiner} ${names.at(-1)}`;
};

export const lineHeights: TypeToken[] = Object.entries(theme.lineHeight).map(
  ([token, value]) => ({
    token,
    id: `line-height-${token}`,
    value: String(value),
    text: styleRange(token as keyof typeof theme.lineHeight),
  })
);

export const fontFamilies: (TypeToken & { stack: string })[] = inOrder<string>(
  theme.fontFamily,
  ['base']
).map(([token, stack]) => ({
  token,
  id: `font-family-${token}`,
  value: stack.split(',')[0].replaceAll('"', ''),
  stack,
}));
