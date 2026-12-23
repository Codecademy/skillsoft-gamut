import type { SpliceMigration } from '../../lib/types';
import type { ColorRolesManifest } from '../../presets/color-roles/manifest';

import { refreshEdits } from './refresh';

/*
  Updates the pointer in `color-roles:` comments an earlier run left, to the
  one this run writes. Runs first, so the other passes see current comments.
*/
export const colorRolesRefresh: SpliceMigration<ColorRolesManifest> = {
  name: 'color-roles-refresh',
  kind: 'splice',
  description:
    'Rewrite the pointer in color-roles comments an earlier run left, to the one this run writes.',
  edits({ source }) {
    return refreshEdits(source);
  },
};
