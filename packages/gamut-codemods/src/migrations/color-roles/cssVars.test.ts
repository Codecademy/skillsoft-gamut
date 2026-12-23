import { describe, expect, it } from 'vitest';

import { describe as describeColor } from './cssVars';

describe('describe (color-roles warning text)', () => {
  it('says a split lists its roles', () => {
    expect(
      describeColor('background', {
        kind: 'split',
        to: ['surface-raised', 'surface-default'],
        rule: 'Rule.',
      })
    ).toBe("'background' splits into surface-raised | surface-default. Rule.");
  });

  it('says a retirement names its closest role when there is one', () => {
    expect(
      describeColor('background-contrast', {
        kind: 'retire',
        to: ['surface-raised'],
        rule: 'Rule.',
      })
    ).toContain('is retired (closest: surface-raised)');
    expect(
      describeColor('editor-atom', { kind: 'retire', to: [], rule: 'Rule.' })
    ).toBe("'editor-atom' is retired. Rule.");
  });

  it('says a pending name waits for its role', () => {
    expect(
      describeColor('shadow-x', { kind: 'pending', to: [], rule: 'Rule.' })
    ).toBe("'shadow-x' is pending. Rule.");
  });
});
