import { describe, expect, it } from 'vitest';

import install from './install.mjs';

describe('gamut plugin install', () => {
  it('refuses --theme before installing anything', async () => {
    await expect(install(['cursor', '--theme', 'codecademy'])).rejects.toThrow(
      '--theme was removed'
    );
  });
});
