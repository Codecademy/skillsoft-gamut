import { describe, expect, it } from 'vitest';

import { codecademyTheme } from '../codecademy';
import { gamutTheme } from '../gamut';

const DEPTHS = ['low', 'low-hover', 'low-pressed', 'medium', 'high'] as const;

describe('theme depth', () => {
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

  it.each([
    ['gamut', gamutTheme],
    ['codecademy', codecademyTheme],
  ])('%s composes shadow-key and shadow-ambient at every depth', (_, theme) => {
    for (const depth of DEPTHS) {
      const shadow = theme.depth[depth];
      expect(shadow).not.toContain('undefined');
      expect(shadow).toContain('var(--color-shadow-key)');
      expect(shadow).toContain('var(--color-shadow-ambient)');
    }
  });

  it('gives gamut the soft depth scale', () => {
    expect(gamutTheme.depth).toEqual({
      low: '0 1px 4px 0 var(--color-shadow-key), 0 2px 7px 0 var(--color-shadow-ambient)',
      'low-hover':
        '0 2px 6px 0 var(--color-shadow-key), 0 6px 16px 0 var(--color-shadow-ambient)',
      'low-pressed':
        '0 1px 2px 0 var(--color-shadow-key), 0 1px 3px 0 var(--color-shadow-ambient)',
      medium:
        '0 4px 8px 0 var(--color-shadow-key), 0 8px 24px 0 var(--color-shadow-ambient)',
      high: '0 8px 16px 0 var(--color-shadow-key), 0 16px 48px 0 var(--color-shadow-ambient)',
    });
  });

  it("gives Codecademy old core's hard-offset depth scale", () => {
    const none =
      '0 0 0 0 var(--color-shadow-key), 0 0 0 0 var(--color-shadow-ambient)';
    expect(codecademyTheme.depth).toEqual({
      low: '-4px 4px 0 0 var(--color-shadow-key), 0 0 0 0 var(--color-shadow-ambient)',
      'low-hover':
        '-8px 8px 0 0 var(--color-shadow-key), 0 0 0 0 var(--color-shadow-ambient)',
      'low-pressed': none,
      medium: none,
      high: none,
    });
  });
});
