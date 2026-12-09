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
    expect(system.shadow({ boxShadow: 'none', theme })).toEqual({
      boxShadow: 'none',
    });
    expect(
      system.shadow({ boxShadow: '0 0 4px rgba(0, 0, 0, 0.15)', theme })
    ).toEqual({ boxShadow: '0 0 4px rgba(0, 0, 0, 0.15)' });
  });
});
