import * as Gamut from '@skillsoft/gamut';
import { Box, Tabs } from '@skillsoft/gamut';
import { css, styled, variant } from '@skillsoft/gamut-styles';
import { Thing } from './thing';

const Wrapped = styled(Box) as any;
const Div = styled.div`
  color: red;
`;
const Alias = Box;
function Local() {
  return null;
}
class Klass {}

export const a = <Local bg="palette-neutral-dark-1000" />;
export const b = <Klass bg="palette-neutral-dark-1000" />;
export const c = <Alias bg="palette-neutral-dark-1000" />;
export const d = <Div bg="navy" />;
export const e = <Gamut.Box bg="palette-neutral-dark-1000" />;
export const f = <Tabs.Item bg="palette-neutral-dark-1000" />;
export const g = <Thing.Item bg="palette-neutral-dark-1000" />;
export const h = <Box style={{ color: 'navy' }} />;
export const i = <Box variant={{ bg: 'palette-neutral-dark-1000' }} />;
export const j = <Unknown bg="palette-neutral-dark-1000" />;
export const k = <Wrapped bg="palette-neutral-dark-1000" />;
export const l = <svg xlink:data={'navy'} />;

export const m = css({ color: ('surface-current' as any)! });
export const n = variant({ variants: { a: { bg: 'surface-default' } } });
export const o = css({ [dynamicKey]: 'navy' });
export const p = css({ bg: ['palette-neutral-dark-1000', 'surface-default'] });
export const q = css({ color: `${'navy'}` });
export const r = css({ bg: { base: 'palette-neutral-dark-1000', md: 'surface-raised' } });
