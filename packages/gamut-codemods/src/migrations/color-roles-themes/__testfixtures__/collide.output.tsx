import { codecademyTheme as adminTheme, codecademyTheme as coreTheme } from 'gamut-styles';

const codecademyTheme = { name: 'local' };

export const a = coreTheme;
export const b = codecademyTheme;
export const c = adminTheme;
export const withParam = (codecademyTheme: string) => coreTheme;
