import { css, useColorModes } from '@skillsoft/gamut-styles';

export const keys = (theme: any) => {
  const { 'text-disabled': dis } = theme.colors;
  const { colors = theme.colors } = theme;
  return [dis, colors];
};
export const modes = ({ theme: { modes: { light: { text } = {} } } }: any) => text;
export const pairs = () => {
  const [mode, { text }] = useColorModes();
  return [mode, text];
};
export const computed = (theme: any, key: string) => theme.colors[key];
export const optional = (theme: any) => theme.colors?.['text'];
export const numeric = css({ 0: 'background-primary' });
export const plain = { color: 'text-disabled' };
