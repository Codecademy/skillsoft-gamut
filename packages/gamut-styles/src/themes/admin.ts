import * as values from '../tokens/generated/admin/values';
import { fontFamily, fontWeight } from '../variables';
import { createBrandTheme } from './createBrandTheme';

/*
 * Admin: old admin rebuilt as a brand of the generated color system
 * (@skillsoft/gamut-brand brands/admin.ts). Fonts and weights are old core's, which old
 * admin used, unchanged. Depth is the soft scale every brand but the
 * Codecademy theme uses.
 */
export const adminTheme = createBrandTheme(values, {
  name: 'admin',
  fontFamily,
  fontWeight,
});

export type AdminThemeShape = typeof adminTheme;

export interface AdminTheme extends AdminThemeShape {}
