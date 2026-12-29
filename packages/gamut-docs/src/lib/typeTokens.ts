/*
 * The single tokens on Typography > Tokens. Weights, line heights, and fonts come
 * from the theme, so they change when the tokens do.
 *
 * TODO (GMT-1893): the sizes come from `TEXT_STYLES`, because the theme doesn't
 * have them until PR 117 merges. Once it has, read them from `theme.fontSize`.
 */
import { theme } from '@skillsoft/gamut-styles';

import {
  TEXT_STYLES,
  type TextStyle,
  textStyleNames,
  toRem,
} from './textStyles';

export interface TypeToken {
  /* More than one when they have the same value. */
  tokens: string[];
  /* The row's anchor, such as `font-weight-500`. */
  id: string;
  value: string;
  /* The text styles that use the token, if the table lists them. */
  styles?: string;
}

/* The text styles that use a token. They're next to each other in the scale. */
const stylesWith = (test: (style: TextStyle) => boolean) => {
  const names = textStyleNames.filter((name) => test(TEXT_STYLES[name]));
  if (names.length < 2) return names[0];
  const joiner = names.length > 2 ? 'to' : 'and';
  return `${names[0]} ${joiner} ${names.at(-1)}`;
};

const fontSize = (size: number, styles: string): TypeToken => ({
  tokens: [String(size)],
  id: `font-size-${size}`,
  value: toRem(size),
  styles,
});

/* From largest to smallest, with the small-screen sizes in their place. */
export const fontSizes: TypeToken[] = textStyleNames
  .flatMap((name) => {
    const { size, smallSize }: TextStyle = TEXT_STYLES[name];
    return smallSize
      ? [fontSize(size, name), fontSize(smallSize, `${name} on small screens`)]
      : [fontSize(size, name)];
  })
  .sort((a, b) => Number(b.tokens[0]) - Number(a.tokens[0]));

/* One row for each weight. The names that say what a weight is for come first. */
export const fontWeights: TypeToken[] = [
  ...new Set(Object.values<number>(theme.fontWeight)),
]
  .sort((a, b) => a - b)
  .map((weight) => {
    const tokens = Object.entries<number>(theme.fontWeight)
      .filter(([, value]) => value === weight)
      .map(([token]) => token);
    const isNumber = (token: string) => token === String(weight);
    return {
      tokens: [
        ...tokens.filter((token) => !isNumber(token)),
        ...tokens.filter(isNumber),
      ],
      id: `font-weight-${weight}`,
      value: String(weight),
      styles: stylesWith((style) => tokens.includes(style.weight)) ?? 'None',
    };
  });

export const lineHeights: TypeToken[] = Object.entries(theme.lineHeight).map(
  ([token, value]) => ({
    tokens: [token],
    id: `line-height-${token}`,
    value: String(value),
    styles: stylesWith(({ lineHeight }) => lineHeight === token),
  })
);

/* The default font is first. */
export const fontFamilies: (TypeToken & { stack: string })[] =
  Object.entries<string>(theme.fontFamily)
    .sort(([a], [b]) => Number(b === 'base') - Number(a === 'base'))
    .map(([token, stack]) => ({
      tokens: [token],
      id: `font-family-${token}`,
      value: stack.split(',')[0].replaceAll('"', ''),
      stack,
    }));
