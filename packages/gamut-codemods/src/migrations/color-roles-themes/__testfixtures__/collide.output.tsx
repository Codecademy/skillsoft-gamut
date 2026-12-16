import { gamutTheme, codecademyTheme as coreTheme } from 'gamut-styles';

const codecademyTheme = { name: 'local' };

export const a = coreTheme;
export const b = codecademyTheme;
export const c = gamutTheme;
export const withParam = (codecademyTheme: string) => coreTheme;
