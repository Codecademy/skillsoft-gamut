/* color-roles: lxStudioPalette: Removed with lxStudioTheme. Use the gamutTheme color role that plays the same part here (the roles are on the color-roles aliases list); there is no one-to-one token. */
import { createTheme, gamutTheme, lxStudioPalette } from '@skillsoft/gamut-styles';

export const compact = createTheme(gamutTheme).addColors({
  /* color-roles: lxStudioPalette: Removed with lxStudioTheme. Use the gamutTheme color role that plays the same part here (the roles are on the color-roles aliases list); there is no one-to-one token. */ ...lxStudioPalette,
  'brand-accent': '#ff8800',
});
