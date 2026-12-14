import { GamutProvider, codecademyTheme } from '@skillsoft/gamut-styles';

export const App = ({ children }) => (
  <GamutProvider /* color-roles: platformTheme started in dark mode; codecademyTheme starts light. Where the app should stay dark, wrap it in <ColorMode mode="dark" bg="surface-default">, then delete this comment. */ theme={codecademyTheme}>{children}</GamutProvider>
);
