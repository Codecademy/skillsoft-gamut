import { describe, expect, it } from 'vitest';

import { originalCodecademyBrand } from '../brands/originalCodecademy';
import { skillsoftBrand } from '../brands/skillsoft';
import { toDtcgMode, toDtcgPalette } from '../emit';
import { MODES } from '../roles';
import { createColorSystem } from '../system';
import { validate } from '../validate';

/* `{palette.neutral-dark.1100-a12}` → the value at that path, or undefined. */
const resolveRef = (root: Record<string, unknown>, ref: string) =>
  ref
    .slice(1, -1)
    .split('.')
    .reduce<unknown>(
      (node, key) =>
        node && typeof node === 'object'
          ? (node as Record<string, unknown>)[key]
          : undefined,
      root
    );

/*
 * Resolved roles are what the build emits, so a brand override has to show up
 * there, not just in the brand's input.
 */
describe('brand role overrides', () => {
  it('resolve to the override reference in the mode it is set for', () => {
    const system = createColorSystem(originalCodecademyBrand);
    expect(system.roles.dark['action-primary'].ref).toEqual({
      slot: 'accent',
      grade: 300,
    });
  });

  /* A bare-reference override keeps the role's alpha, so the emitted entry is -a12. */
  it('emit the translucent entry a bare-reference override needs', () => {
    const system = createColorSystem({
      ...skillsoftBrand,
      overrides: {
        roles: {
          light: { 'shadow-ambient': { slot: 'primary', grade: 800 } },
        },
      },
    });
    const palette = toDtcgPalette(system) as Record<string, unknown>;
    const value = toDtcgMode(system, 'light')['shadow-ambient'] as {
      $value: string;
    };
    expect(value.$value).toBe('{palette.primary.800-a12}');
    expect(resolveRef(palette, value.$value)).toBeDefined();
  });

  /* Every reference the emitted JSON makes has a palette entry to resolve to. */
  it('emits a palette entry for every role reference', () => {
    const system = createColorSystem(originalCodecademyBrand);
    const palette = toDtcgPalette(system) as Record<string, unknown>;
    const dangling = MODES.flatMap((mode) =>
      Object.entries(toDtcgMode(system, mode))
        .map(([token, group]) => [
          token,
          (group as { $value?: unknown }).$value,
        ])
        .filter(
          (entry): entry is [string, string] =>
            typeof entry[1] === 'string' && entry[1].startsWith('{')
        )
        .filter(([, ref]) => resolveRef(palette, ref) === undefined)
        .map(([token, ref]) => `${mode} ${token} → ${ref}`)
    );
    expect(dangling).toEqual([]);
  });

  it('keep the role alpha when the override is a bare reference', () => {
    const system = createColorSystem({
      ...skillsoftBrand,
      overrides: {
        roles: { light: { 'shadow-key': { slot: 'primary', grade: 1100 } } },
      },
    });
    const base = createColorSystem(skillsoftBrand).roles.light['shadow-key'];
    expect(base.alpha).toBeDefined();
    expect(system.roles.light['shadow-key'].key).toBe(
      `palette-primary-1100-a${Math.round(base.alpha! * 100)}`
    );
    expect(system.roles.light['shadow-key'].alpha).toBe(base.alpha);
  });

  /* An alpha override on a state veil is what the hover → pressed check reads. */
  it('measures hover → pressed at the overridden alpha', () => {
    const system = createColorSystem({
      ...skillsoftBrand,
      overrides: {
        roles: {
          light: {
            'state-pressed': {
              ref: { slot: 'primary', grade: 600 },
              alpha: 0.06,
            },
          },
        },
      },
    });
    const step = validate(system).find((c) =>
      c.name.startsWith('hover → pressed')
    );
    expect(step?.pass).toBe(false);
  });
});
