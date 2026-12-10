import { describe, expect, it } from 'vitest';

import { adminTheme } from '../admin';
import { lxStudioTheme } from '../lxStudio';
import { originalCodecademyTheme } from '../originalCodecademy';
import { platformTheme } from '../platform';
import { skillsoftTheme } from '../skillsoft';

const DEPTHS = ['low', 'low-hover', 'low-pressed', 'medium', 'high'] as const;

describe('brand depth', () => {
  // Admin and platform share old core's pins, not its hard-offset shadow.
  it('makes shadow-ambient transparent for Original Codecademy only', () => {
    const transparent = Object.entries({
      skillsoft: skillsoftTheme,
      originalCodecademy: originalCodecademyTheme,
      admin: adminTheme,
      platform: platformTheme,
      lxStudio: lxStudioTheme,
    })
      .filter(([, theme]) =>
        /--color-shadow-ambient: var\(--color-[\w-]+-a0\);/.test(
          theme.tokensCss
        )
      )
      .map(([name]) => name);
    expect(transparent).toEqual(['originalCodecademy']);
  });

  it.each([
    ['skillsoft', skillsoftTheme],
    ['originalCodecademy', originalCodecademyTheme],
    ['admin', adminTheme],
    ['platform', platformTheme],
    ['lxStudio', lxStudioTheme],
  ])('%s has a shadow at every depth', (_, theme) => {
    for (const depth of DEPTHS) {
      const shadow = theme.depth[depth];
      expect(shadow).not.toContain('undefined');
      expect(shadow).toContain('var(--color-shadow-key)');
      expect(shadow).toContain('var(--color-shadow-ambient)');
    }
  });

  it('gives skillsoft the soft depth scale', () => {
    expect(skillsoftTheme.depth).toEqual({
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

  // Medium and high draw a pattern instead of a shadow.
  it('gives Original Codecademy the hard-offset depth scale', () => {
    const none =
      '0 0 0 0 var(--color-shadow-key), 0 0 0 0 var(--color-shadow-ambient)';
    expect(originalCodecademyTheme.depth).toEqual({
      low: '-4px 4px 0 0 var(--color-shadow-key), 0 0 0 0 var(--color-shadow-ambient)',
      'low-hover':
        '-8px 8px 0 0 var(--color-shadow-key), 0 0 0 0 var(--color-shadow-ambient)',
      'low-pressed': none,
      medium: none,
      high: none,
    });
  });
});
