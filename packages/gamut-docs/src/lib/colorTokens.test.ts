import { ROLES as GENERATOR_ROLES } from '@skillsoft/gamut-system';
import { describe, expect, it } from 'vitest';

import { contrastRule } from './colorTokens';

describe('contrastRule', () => {
  it.each(GENERATOR_ROLES.map((role) => [role.token, role] as const))(
    'matches the generator for %s',
    (token, { floor, against }) => {
      expect(contrastRule(token)).toEqual(
        floor === undefined ? undefined : { floor, against }
      );
    }
  );
});
