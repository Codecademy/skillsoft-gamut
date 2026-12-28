import { describe, expect, it } from 'vitest';

import {
  typographyElementVariants,
  typographyStyleVariants,
} from '../../../gamut/src/Typography/variants';
import {
  SCALE_RANGES,
  TEXT_STYLES,
  type TextStyle,
  textStyleCss,
  textStyleNames,
  titleLevels,
} from './textStyles';

const ascending = [...textStyleNames].reverse();

describe('TEXT_STYLES', () => {
  it('goes from largest to smallest', () => {
    const sizes = textStyleNames.map((name) => TEXT_STYLES[name].size);
    expect(sizes).toEqual([...sizes].sort((a, b) => b - a));
  });

  /* Only the titles, because the paragraph styles have other names until PR 117
     merges. */
  it.each(textStyleNames.filter((name) => name.startsWith('title-')))(
    'has the weight, line height, and default tag that Text gives %s',
    (name) => {
      const variants: Record<string, object> = typographyStyleVariants;
      const { tag, weight, lineHeight } = TEXT_STYLES[name] as TextStyle;
      expect(variants[name]).toMatchObject({ fontWeight: weight, lineHeight });
      expect(typographyElementVariants[tag!]).toEqual(variants[name]);
    }
  );
});

describe('titleLevels', () => {
  it('is two styles smaller, then one at a time', () => {
    expect(titleLevels('title-lg', 2)).toEqual(['title-sm', 'title-xs']);
    expect(titleLevels('title-xxl', 3)).toEqual([
      'title-lg',
      'title-md',
      'title-sm',
    ]);
  });

  it('is `p-md` below the smallest title', () => {
    expect(titleLevels('title-md', 3)).toEqual(['title-xs', 'p-md', 'p-md']);
  });
});

describe('SCALE_RANGES', () => {
  it('covers the scale without a gap', () => {
    expect(SCALE_RANGES[0].from).toBe(ascending[0]);
    expect(SCALE_RANGES.at(-1)?.to).toBe(ascending.at(-1));
    SCALE_RANGES.slice(1).forEach(({ from }, i) => {
      expect(from).toBe(SCALE_RANGES[i].to);
    });
  });

  it.each(SCALE_RANGES)(
    'steps by $label from $from to $to, rounded to an even number',
    ({ from, to, ratio }) => {
      const range = ascending.slice(
        ascending.indexOf(from),
        ascending.indexOf(to) + 1
      );
      range.slice(1).forEach((name, i) => {
        const last = TEXT_STYLES[range[i]].size;
        expect(TEXT_STYLES[name].size).toBe(Math.round((last * ratio) / 2) * 2);
      });
    }
  );
});

describe('textStyleCss', () => {
  it('sets the size, weight, and line height', () => {
    expect(textStyleCss('title-lg')).toBe(
      'font-size: 2.125rem; font-weight: 500; line-height: 1.3'
    );
  });

  it('uses the small-screen size when a style has one', () => {
    expect(textStyleCss('title-xxl', { small: true })).toContain('3.125rem');
    expect(textStyleCss('p-md', { small: true })).toContain('1rem');
  });

  it('scales with a drawing of a screen', () => {
    expect(textStyleCss('p-md', { screen: 375 })).toContain(
      'calc(16 / 375 * 100cqi)'
    );
  });
});
