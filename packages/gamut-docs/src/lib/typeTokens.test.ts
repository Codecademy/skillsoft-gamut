import { theme } from '@skillsoft/gamut-styles';
import { describe, expect, it } from 'vitest';

import { TEXT_STYLES } from './textStyles';
import {
  fontFamilies,
  fontSizes,
  fontWeights,
  lineHeights,
} from './typeTokens';

const tokens = (rows: { tokens: string[] }[]) =>
  rows.flatMap((row) => row.tokens).sort();

describe('type tokens', () => {
  it('lists every weight, line height, and font in the theme', () => {
    expect(tokens(fontWeights)).toEqual(Object.keys(theme.fontWeight).sort());
    expect(tokens(lineHeights)).toEqual(Object.keys(theme.lineHeight).sort());
    expect(tokens(fontFamilies)).toEqual(Object.keys(theme.fontFamily).sort());
  });

  it('gives each row its own anchor', () => {
    const ids = [
      ...Object.keys(TEXT_STYLES),
      ...[...fontSizes, ...fontWeights, ...lineHeights, ...fontFamilies].map(
        ({ id }) => id
      ),
    ];
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('fontSizes', () => {
  it('goes from largest to smallest, with the small-screen sizes', () => {
    expect(fontSizes.map(({ tokens: [token] }) => token)).toEqual(
      '62 50 46 42 34 28 24 20 18 16 14 12'.split(' ')
    );
  });

  it('has the value in rem and the text style that uses it', () => {
    expect(fontSizes[1]).toEqual({
      tokens: ['50'],
      id: 'font-size-50',
      value: '3.125rem',
      styles: 'title-xxl on small screens',
    });
  });
});

describe('fontWeights', () => {
  it('has a row for each weight, with every name for it', () => {
    expect(
      fontWeights.map(({ tokens, value, styles }) => [value, tokens, styles])
    ).toEqual([
      ['400', ['base', '400'], 'p-lg to p-xs'],
      ['500', ['title', 'bold', '500'], 'title-xxl to title-xs'],
      ['700', ['700'], 'None'],
    ]);
  });
});

describe('lineHeights', () => {
  it('names the text styles that use each one', () => {
    const uses = Object.fromEntries(
      lineHeights.map(({ tokens: [token], styles }) => [token, styles])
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
      tokens: ['base'],
      value: 'Skillsoft Text',
    });
  });
});
