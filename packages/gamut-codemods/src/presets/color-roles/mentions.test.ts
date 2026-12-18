import { describe, expect, it } from 'vitest';

import { colorRolesPreset } from './index';

describe('color-roles mentions', () => {
  it('passes a file that reads theme.colors through a binding', () => {
    expect(
      colorRolesPreset.mentions('const c = theme.colors;\nconst ink = c.text;')
    ).toBe(true);
  });

  it('passes a color prop built from an interpolated template', () => {
    expect(colorRolesPreset.mentions('<Box bg={`${v}-hover`} />')).toBe(true);
  });

  it('skips a file with no color names', () => {
    expect(
      colorRolesPreset.mentions(
        "import { Box } from '@skillsoft/gamut';\nconst x = 1;"
      )
    ).toBe(false);
  });
});
