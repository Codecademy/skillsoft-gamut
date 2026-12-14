import { describe, expect, it } from 'vitest';

import { gamutTheme } from './gamut';

describe('themes', () => {
  it('gamut - theme shape', () => {
    expect(gamutTheme).toMatchSnapshot();
  });
});
