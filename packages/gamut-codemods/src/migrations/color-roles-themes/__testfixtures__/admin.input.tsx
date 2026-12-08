import { adminTheme, GamutProvider } from '@skillsoft/gamut-styles';
import type { AdminThemeShape } from '@skillsoft/gamut-styles';

export const App = () => <GamutProvider theme={adminTheme} />;

export type Shape = AdminThemeShape;
