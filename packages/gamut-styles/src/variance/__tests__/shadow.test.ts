import { describe, expect, it } from 'vitest';

import { skillsoftTheme as theme } from '../../themes';
import * as system from '../props';

describe('boxShadow', () => {
  it.each(['low', 'low-hover', 'low-pressed', 'medium', 'high'] as const)(
    'resolves the %s depth to the theme shadow',
    (depth) => {
      expect(system.shadow({ boxShadow: depth, theme })).toEqual({
        boxShadow: theme.depth[depth],
      });
    }
  );

  it('passes through a raw CSS shadow escape hatch', () => {
    // eslint-disable-next-line @skillsoft/gamut/no-raw-box-shadow -- tests that a raw shadow passes through
    const raw = '0 0 4px rgba(0, 0, 0, 0.15)';
    expect(system.shadow({ boxShadow: 'none', theme })).toEqual({
      boxShadow: 'none',
    });
    expect(system.shadow({ boxShadow: raw, theme })).toEqual({
      boxShadow: raw,
    });
  });
});
