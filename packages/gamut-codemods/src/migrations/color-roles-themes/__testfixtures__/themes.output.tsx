import type { GamutTheme } from '@skillsoft/gamut-styles';
import {
  codecademyTheme,
  GamutProvider,
} from '@skillsoft/gamut-styles';

import { settings } from './settings';

export const Percipio = () => <GamutProvider />;

export const Core = () => <GamutProvider theme={codecademyTheme} />;

export const themes = { coreTheme: codecademyTheme, dark: { ...codecademyTheme, mode: 'dark' } };

export const label = settings.coreTheme;

export type Typed = GamutTheme;

declare module '@emotion/react' {
  export interface Theme extends GamutTheme {}
}
