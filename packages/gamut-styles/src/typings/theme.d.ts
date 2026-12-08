import '@emotion/react';
import { GamutTheme } from '../themes';

declare module '@emotion/react' {
  export interface Theme extends GamutTheme {
    useLogicalProperties?: boolean;
  }
}
