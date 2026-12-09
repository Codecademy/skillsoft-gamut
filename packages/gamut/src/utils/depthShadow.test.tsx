import { theme } from '@skillsoft/gamut-styles';
import { describe, expect, it } from 'vitest';

import { depthShadow } from './elevation';

describe('depthShadow', () => {
  it.each(['low', 'low-hover', 'low-pressed', 'medium', 'high'] as const)(
    'returns the theme’s %s depth',
    (depth) => {
      expect(depthShadow(depth)({ theme })).toEqual({
        boxShadow: theme.depth[depth],
      });
    }
  );
});
