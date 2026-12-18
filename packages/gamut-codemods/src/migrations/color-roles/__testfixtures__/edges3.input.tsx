import * as Gamut from '@skillsoft/gamut';
import { Box } from '@skillsoft/gamut';
import { makeStyle } from './makeStyle';

export const deep = <Gamut.Box.Inner bg="navy" />;
export const called = makeStyle()({ bg: 'navy' });
export const renamed = (theme: any) => {
  const { text: t } = theme.colors;
  return t;
};
export const B = <Box />;
