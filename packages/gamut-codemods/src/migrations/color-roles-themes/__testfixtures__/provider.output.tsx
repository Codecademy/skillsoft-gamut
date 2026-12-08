import { GamutProvider } from '@skillsoft/gamut-styles';

export const App = ({ children }) => (
  <GamutProvider
    useLogicalProperties
  >
    {children}
  </GamutProvider>
);
