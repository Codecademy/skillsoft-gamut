import type { Manifest } from '../../lib/manifest';
import { manifest as scopeSwapManifest } from '../scope-swap/manifest';

/*
  The font-size scale moved to 24 / 28 / 46 / 62 for the old 22 / 26 / 44 / 64
  keys, and gained a 12px step. The old keys no longer exist in the scale, so
  a fontSize prop that still names one would fall back to the browser default.
  Radius needs no entry: its token names are the same and only the values moved.
*/
export const manifest: Manifest = {
  ...scopeSwapManifest,
  componentProps: {
    package: '@skillsoft/gamut',
    components: {},
  },
  fontSizeKeys: {
    22: 24,
    26: 28,
    44: 46,
    64: 62,
  },
};
