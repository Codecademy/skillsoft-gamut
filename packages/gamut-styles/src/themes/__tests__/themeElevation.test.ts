import { describe, expect, it } from 'vitest';

import { codecademyTheme } from '../codecademy';
import { gamutTheme } from '../gamut';

/*
 * Theme elevations draw every depth in the shadow roles, so
 * no shadow names a color the theme doesn't have. The theme flattens
 * the scale to `<state>-shadow` and `<state>-transform`.
 */
const STATES = ['rest', 'hover', 'hoverMirrored'] as const;

describe('theme elevation', () => {
  it.each([
    ['gamut', gamutTheme],
    ['codecademy', codecademyTheme],
  ])('%s composes shadow-key and shadow-ambient at every depth', (_, theme) => {
    const elevation = theme.elevation as Record<string, string>;
    for (const state of STATES) {
      const shadow = elevation[`${state}-shadow`];
      expect(shadow).not.toContain('undefined');
      expect(shadow).toContain('var(--color-shadow-key)');
      expect(shadow).toContain('var(--color-shadow-ambient)');
    }
  });

  it.each([['gamut', gamutTheme]])(
    'gives %s the soft raised shadow',
    (_, theme) => {
      expect(theme.elevation).toMatchObject({
        'rest-shadow':
          '0 1px 4px 0 var(--color-shadow-key), 0 2px 7px 0 var(--color-shadow-ambient)',
        'hover-shadow':
          '0 2px 6px 0 var(--color-shadow-key), 0 6px 16px 0 var(--color-shadow-ambient)',
      });
    }
  );

  it("gives Codecademy old core's hard offset", () => {
    expect(codecademyTheme.elevation).toMatchObject({
      'rest-shadow':
        '-4px 4px 0 0 var(--color-shadow-key), 0 0 0 0 var(--color-shadow-ambient)',
      'hover-shadow':
        '-8px 8px 0 0 var(--color-shadow-key), 0 0 0 0 var(--color-shadow-ambient)',
      'hover-transform': 'translate(4px, -4px)',
    });
  });

  it('makes shadow-ambient transparent for Codecademy only', () => {
    const transparent = Object.entries({
      gamut: gamutTheme,
      codecademy: codecademyTheme,
    })
      .filter(([, theme]) =>
        /--color-shadow-ambient: var\(--color-[\w-]+-a0\);/.test(
          theme.tokensCss
        )
      )
      .map(([name]) => name);
    expect(transparent).toEqual(['codecademy']);
  });
});
