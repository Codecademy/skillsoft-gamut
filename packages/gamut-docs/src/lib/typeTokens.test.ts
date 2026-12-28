import { theme } from '@skillsoft/gamut-styles';
import { describe, expect, it } from 'vitest';

import { TEXT_STYLES } from './textStyles';
import {
  fontFamilies,
  fontSizes,
  fontWeights,
  lineHeights,
  smallFontSizes,
} from './typeTokens';

const tokens = (rows: { token: string }[]) =>
  rows.map(({ token }) => token).sort();

describe('type tokens', () => {
  it('lists every weight, line height, and font in the theme', () => {
    expect(tokens(fontWeights)).toEqual(Object.keys(theme.fontWeight).sort());
    expect(tokens(lineHeights)).toEqual(Object.keys(theme.lineHeight).sort());
    expect(tokens(fontFamilies)).toEqual(Object.keys(theme.fontFamily).sort());
  });

  /* The theme gets the sizes in PR 117. */
  it.runIf('62' in theme.fontSize)('lists every size in the theme', () => {
    expect(
      Object.fromEntries(
        [...fontSizes, ...smallFontSizes].map(({ token, value }) => [
          token,
          value,
        ])
      )
    ).toEqual(theme.fontSize);
  });

  it('gives each row its own anchor', () => {
    const ids = [
      ...Object.keys(TEXT_STYLES),
      ...[
        fontSizes,
        smallFontSizes,
        fontWeights,
        lineHeights,
        fontFamilies,
      ].flatMap((rows) => rows.map(({ id }) => id)),
    ];
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('fontSizes', () => {
  it('has a size for each text style, in rem', () => {
    expect(fontSizes).toHaveLength(Object.keys(TEXT_STYLES).length);
    expect(fontSizes.at(-1)).toEqual({
      token: '12',
      id: 'font-size-12',
      value: '0.75rem',
      text: 'p-xs',
    });
  });

  it('lists the small-screen sizes apart', () => {
    expect(smallFontSizes.map(({ token, text }) => [token, text])).toEqual([
      ['50', 'title-xxl'],
      ['42', 'title-xl'],
    ]);
  });
});

describe('fontWeights', () => {
  it('starts with the two that text styles use', () => {
    expect(fontWeights.slice(0, 2).map(({ token }) => token)).toEqual([
      'base',
      'title',
    ]);
  });
});

describe('lineHeights', () => {
  it('names the text styles that use each one', () => {
    const uses = Object.fromEntries(
      lineHeights.map(({ token, text }) => [token, text])
    );
    expect(uses).toEqual({
      base: 'p-lg to p-xs',
      spacedTitle: 'title-lg to title-xs',
      title: 'title-xxl and title-xl',
    });
  });
});

describe('fontFamilies', () => {
  it('shows the first font in the stack', () => {
    expect(fontFamilies[0]).toMatchObject({
      token: 'base',
      value: 'Skillsoft Text',
    });
  });
});
