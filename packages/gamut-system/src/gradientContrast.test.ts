import { wcagContrast } from 'culori';
import { describe, expect, it } from 'vitest';

import { worstGradientContrast } from './gradientContrast';
import { MODES, ROLES } from './roles';
import { createColorSystem } from './system';
import { THEME_INPUTS } from './themes';

/*
 * The text, border, action and chart roles are held to their floor on the
 * gradient fills as well as the flat surfaces: the Color docs promise it, and
 * Alert's message is text-default over them (variants.tsx). text-inverse is
 * left out, as it only labels filled actions.
 */
const ON_GRADIENTS = ROLES.filter(
  ({ token, group, floor }) =>
    floor !== undefined &&
    ['text', 'border', 'action', 'viz'].includes(group) &&
    token !== 'text-inverse'
);

describe('roles over gradient fills', () => {
  it.each(
    THEME_INPUTS.map((themeInput) => [
      createColorSystem(themeInput).themeInput.name,
      themeInput,
    ])
  )(
    '%s: text, borders, actions and chart colors clear their floors at every sampled point',
    (_name, themeInput) => {
      const system = createColorSystem(themeInput);
      for (const mode of MODES) {
        for (const token of Object.keys(system.gradients[mode])) {
          for (const { token: role, floor } of ON_GRADIENTS) {
            const ink = system.roles[mode][role].hex;
            const worst = worstGradientContrast(system, mode, token, ink);
            expect(
              worst.ratio,
              `${mode} ${role} on ${token} at ${worst.width}px (${worst.x}, ${worst.y})`
            ).toBeGreaterThanOrEqual(floor!);
          }
        }
      }
    }
  );

  /* The sampler has to fail a bad pairing, or the floor above proves nothing. */
  it('flags white ink on the light brand gradient', () => {
    const system = createColorSystem(THEME_INPUTS[0]);
    const worst = worstGradientContrast(
      system,
      'light',
      'surface-brand-subtle',
      '#ffffff'
    );
    expect(worst.ratio).toBeLessThan(4.5);
  });
});

/*
 * The generator holds chart roles to surface-default only. Gamut's own themes
 * hold them to every flat surface, so a chart works on a card or in an alert.
 */
describe('chart colors on flat surfaces', () => {
  const charts = ROLES.filter(({ group }) => group === 'viz');
  const surfaces = ROLES.filter(
    ({ group, gradient }) => group === 'surface' && !gradient
  );

  it.each(
    THEME_INPUTS.map((themeInput) => [
      createColorSystem(themeInput).themeInput.name,
      themeInput,
    ])
  )(
    '%s: every chart color clears 3:1 on every surface',
    (_name, themeInput) => {
      const { roles } = createColorSystem(themeInput);
      for (const mode of MODES) {
        for (const { token: chart } of charts) {
          for (const { token: surface } of surfaces) {
            expect(
              wcagContrast(roles[mode][chart].hex, roles[mode][surface].hex),
              `${mode} ${chart} on ${surface}`
            ).toBeGreaterThanOrEqual(3);
          }
        }
      }
    }
  );
});
