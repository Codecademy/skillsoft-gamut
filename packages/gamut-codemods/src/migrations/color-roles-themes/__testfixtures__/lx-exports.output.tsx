/* color-roles: lxStudioBorderRadii: Removed with lxStudioTheme. Use `borderRadii` from @skillsoft/gamut-styles instead: gamutTheme is built on it. Its values differ from lxStudio’s, so check the radii on screen. Dedicated border tokens are coming (GMT-1829). lxStudioColors: Removed with lxStudioTheme. Use the gamutTheme color role that plays the same part here (the roles are on the color-roles aliases list); there is no one-to-one token. */
import { GamutProvider, lxStudioBorderRadii, lxStudioColors } from '@codecademy/gamut-styles';

export const radius = lxStudioBorderRadii.md;
export const sapphire = lxStudioColors.sapphire;
export const App = ({ children }: any) => <GamutProvider>{children}</GamutProvider>;
