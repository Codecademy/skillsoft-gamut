import { css, useColorModes } from '@skillsoft/gamut-styles';

export const keys = (theme: any) => {
  const { /* color-roles: 'text-disabled' splits into action-disabled | surface-raised | text-subtle. A disabled label or icon drawn straight on a surface (text button, link, menu item, form label) is `action-disabled`, the same color as a disabled fill. On a disabled fill the label is a knockout: it takes the surface the control sits on, usually `surface-raised`. The value inside a disabled input is `action-disabled` too, since a disabled field no longer carries a disabled fill for it to sit on. The proposal describes `action-disabled` as a fill only; its use as the disabled ink is an addition for the proposal’s next revision. */ 'text-disabled': dis } = theme.colors;
  const { colors = theme.colors } = theme;
  return [dis, colors];
};
export const modes = ({ theme: { modes: { light: { 'text-default': text } = {} } } }: any) => text;
export const pairs = () => {
  const [mode, { 'text-default': text }] = useColorModes();
  return [mode, text];
};
export const computed = (theme: any, key: string) => theme.colors[key];
export const optional = (theme: any) => theme.colors?.['text-default'];
export const numeric = css({ 0: 'background-primary' });
export const plain = { color: 'text-disabled' };
