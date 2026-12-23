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

export const a = <Local bg="navy" />;
export const b = <Klass bg="navy" />;
export const c = <Alias bg="navy" />;
export const d = <Div bg="navy" />;
export const e = <Gamut.Box bg="navy" />;
export const f = <Tabs.Item bg="navy" />;
export const g = <Thing.Item bg="navy" />;
export const h = <Box style={{ color: 'navy' }} />;
export const i = <Box variant={{ bg: 'navy' }} />;
export const j = <Unknown bg="navy" />;
export const k = <Wrapped bg="navy" />;
export const l = <svg xlink:data={'navy'} />;

export const m = css({ color: ('background-current' as any)! });
export const n = variant({ variants: { a: { bg: 'background-primary' } } });
export const o = css({ [dynamicKey]: 'navy' });
export const p = css({ bg: ['navy', 'background-primary'] });
export const q = css({ color: `${'navy'}` });
export const r = css({ bg: { base: 'navy', md: 'white' } });
