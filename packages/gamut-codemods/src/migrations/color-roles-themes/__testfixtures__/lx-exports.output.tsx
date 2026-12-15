import { GamutProvider, lxStudioBorderRadii, lxStudioColors } from '@codecademy/gamut-styles';

export const radius = lxStudioBorderRadii.md;
export const sapphire = lxStudioColors.sapphire;
export const App = ({ children }: any) => <GamutProvider>{children}</GamutProvider>;
