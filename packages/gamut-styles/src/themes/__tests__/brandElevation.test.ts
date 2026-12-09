import { describe, expect, it } from 'vitest';

import { adminTheme } from '../admin';
import { lxStudioTheme } from '../lxStudio';
import { originalCodecademyTheme } from '../originalCodecademy';
import { platformTheme } from '../platform';
import { skillsoftTheme } from '../skillsoft';

/*
 * Brand elevations draw every depth in the shadow roles, so
 * no shadow names a color the brand theme doesn't have. The theme flattens
 * the scale to `<state>-shadow` and `<state>-transform`.
 */
const STATES = ['rest', 'hover', 'hoverMirrored'] as const;
const DEPTHS = ['low', 'low-hover', 'low-pressed', 'medium', 'high'] as const;

describe('brand elevation', () => {
  it.each([
    ['skillsoft', skillsoftTheme],
    ['originalCodecademy', originalCodecademyTheme],
    ['admin', adminTheme],
    ['platform', platformTheme],
    ['lxStudio', lxStudioTheme],
  ])('%s composes shadow-key and shadow-ambient at every depth', (_, theme) => {
    const elevation = theme.elevation as Record<string, string>;
    for (const state of STATES) {
      const shadow = elevation[`${state}-shadow`];
      expect(shadow).not.toContain('undefined');
      expect(shadow).toContain('var(--color-shadow-key)');
      expect(shadow).toContain('var(--color-shadow-ambient)');
    }
  });

  it.each([
    ['skillsoft', skillsoftTheme],
    ['admin', adminTheme],
    ['platform', platformTheme],
    ['lxStudio', lxStudioTheme],
  ])('gives %s the soft raised shadow', (_, theme) => {
    expect(theme.elevation).toMatchObject({
      'rest-shadow':
        '0 1px 4px 0 var(--color-shadow-key), 0 2px 7px 0 var(--color-shadow-ambient)',
      'hover-shadow':
        '0 2px 6px 0 var(--color-shadow-key), 0 6px 16px 0 var(--color-shadow-ambient)',
    });
  });

  it("gives Original Codecademy old core's hard offset", () => {
    expect(originalCodecademyTheme.elevation).toMatchObject({
      'rest-shadow':
        '-4px 4px 0 0 var(--color-shadow-key), 0 0 0 0 var(--color-shadow-ambient)',
      'hover-shadow':
        '-8px 8px 0 0 var(--color-shadow-key), 0 0 0 0 var(--color-shadow-ambient)',
      'hover-transform': 'translate(4px, -4px)',
    });
  });

  /* Admin and platform share old core's pins, not its hard-offset shadow. */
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

  /* Card's soft shadow is the low depth, so the two stay in step. */
  it("matches skillsoft's low depth to its Card elevation", () => {
    expect(skillsoftTheme.depth.low).toBe(
      skillsoftTheme.elevation['rest-shadow']
    );
    expect(skillsoftTheme.depth['low-hover']).toBe(
      skillsoftTheme.elevation['hover-shadow']
    );
  });

  /* No resting shadow: the hard offset appears on hover, and medium and high draw a pattern instead. */
  it('gives Original Codecademy the hard-offset depth scale', () => {
    const none =
      '0 0 0 0 var(--color-shadow-key), 0 0 0 0 var(--color-shadow-ambient)';
    expect(originalCodecademyTheme.depth).toEqual({
      low: none,
      'low-hover':
        '-8px 8px 0 0 var(--color-shadow-key), 0 0 0 0 var(--color-shadow-ambient)',
      'low-pressed': none,
      medium: none,
      high: none,
    });
  });
});
