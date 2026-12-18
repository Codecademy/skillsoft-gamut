import * as Gamut from '@skillsoft/gamut';
import { Box } from '@skillsoft/gamut';
import { makeStyle } from './makeStyle';

export const deep = <Gamut.Box.Inner bg="palette-neutral-dark-1000" />;
export const called = makeStyle()({ bg: 'palette-neutral-dark-1000' });
export const renamed = (theme: any) => {
  const { 'text-default': t } = theme.colors;
  return t;
};
export const B = <Box />;
