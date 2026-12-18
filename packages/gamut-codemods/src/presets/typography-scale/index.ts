import type { Preset } from '../../lib/types';
import { fontSizeKeys } from '../../migrations/font-size-keys';
import { manifest } from './manifest';

export const typographyScale: Preset = {
  name: 'typography-scale',
  description:
    'The font-size scale renumbers 22 / 26 / 44 / 64 to 24 / 28 / 46 / 62, and adds a 12px step.',
  manifest,
  migrations: [fontSizeKeys],
  checklist: [
    'Run your formatter and lint autofix. Renumbered sizes are a few pixels larger, so check tight layouts, such as a heading in a fixed-height header.',
    'Type-check, then look at title-sized headings below 768px. The mobile sizes for the two largest headings are 50 and 42.',
    'Work through the warnings above. Each one is a fontSize value outside a Gamut prop, and it still uses the old key.',
  ],
  conditionalChecklist: {},
};
