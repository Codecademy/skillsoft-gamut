import * as Gamut from '@skillsoft/gamut';
import { Box } from '@skillsoft/gamut';
import { makeStyle } from './makeStyle';

export const deep = <Gamut.Box.Inner /* color-roles: 'navy' is an old palette color with no role of its own, used as the `bg` prop. A dark navy fill is a dark area: make it dark mode with `<ColorMode mode="dark" bg="surface-default">`, say why in a comment, and remove this fill. */ bg="navy" />;
export const called = makeStyle()({ /* color-roles: 'navy' is an old palette color with no role of its own, used as the `bg` value. A dark navy fill is a dark area: make it dark mode with `<ColorMode mode="dark" bg="surface-default">`, say why in a comment, and remove this fill. */ bg: 'navy' });
export const renamed = (theme: any) => {
  const { 'text-default': t } = theme.colors;
  return t;
};
export const B = <Box />;
