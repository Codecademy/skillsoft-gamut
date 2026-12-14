import { GamutProvider, platformTheme } from '@skillsoft/gamut-styles';

export const App = ({ children }) => (
  <GamutProvider theme={platformTheme}>{children}</GamutProvider>
);
