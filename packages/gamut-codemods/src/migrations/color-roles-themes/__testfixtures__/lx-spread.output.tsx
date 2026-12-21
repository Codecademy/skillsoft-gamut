/* color-roles: lxStudioPalette: Removed with lxStudioTheme. Use the gamutTheme color role that plays the same part here (the roles are on the color-roles aliases list); there is no one-to-one token. */
import { createTheme, gamutTheme, lxStudioPalette } from '@skillsoft/gamut-styles';

export const compact = createTheme(gamutTheme).addColors({
  /* color-roles: lxStudioPalette spreads a palette that's been removed. Delete the spread. Theme values in this chain that named its colors stop resolving after that, so pick a role for each. */ ...lxStudioPalette,
  'brand-accent': '#ff8800',
});
