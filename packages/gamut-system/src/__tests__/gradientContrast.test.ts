import { describe, expect, it } from 'vitest';

import { THEME_INPUTS } from '../themes';
import { worstGradientContrast } from '../gradientContrast';
import { MODES } from '../roles';
import { createColorSystem } from '../system';

/* Alert's message is text-default over the gradient fills (variants.tsx). */
describe('text over gradient fills', () => {
  it.each(
    THEME_INPUTS.map((themeInput) => [
      createColorSystem(themeInput).themeInput.name,
      themeInput,
    ])
  )(
    '%s: text-default clears 4.5:1 at every sampled point',
    (_name, themeInput) => {
      const system = createColorSystem(
        themeInput as (typeof THEME_INPUTS)[number]
      );
      for (const mode of MODES) {
        for (const token of Object.keys(system.gradients[mode])) {
          const ink = system.roles[mode]['text-default'].hex;
          const worst = worstGradientContrast(system, mode, token, ink);
          expect(
            worst.ratio,
            `${mode} ${token} at ${worst.width}px (${worst.x}, ${worst.y})`
          ).toBeGreaterThanOrEqual(4.5);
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
