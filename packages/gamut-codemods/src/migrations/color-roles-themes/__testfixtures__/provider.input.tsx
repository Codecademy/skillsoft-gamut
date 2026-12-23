import { GamutProvider, gamutTheme } from '@skillsoft/gamut-styles';

export const App = ({ children }) => (
  <GamutProvider
    theme={gamutTheme}
    useLogicalProperties
  >
    {children}
  </GamutProvider>
);
