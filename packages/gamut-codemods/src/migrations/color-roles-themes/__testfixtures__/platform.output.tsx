import { GamutProvider, gamutTheme } from '@skillsoft/gamut-styles';

export const App = ({ children }) => (
  <GamutProvider /* color-roles: platformTheme started in dark mode; gamutTheme starts light. Where the app should stay dark, wrap it in <ColorMode mode="dark" bg="surface-default">, then delete this comment. */ theme={gamutTheme}>{children}</GamutProvider>
);
