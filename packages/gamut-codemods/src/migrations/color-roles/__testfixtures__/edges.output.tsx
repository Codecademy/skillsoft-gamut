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

export const a = <Local /* color-roles: 'navy' is an old palette color with no role of its own, used as the `bg` prop. A dark navy fill is a dark area: make it dark mode with `<ColorMode mode="dark" bg="surface-default">`, say why in a comment, and remove this fill. */ bg="navy" />;
export const b = <Klass /* color-roles: 'navy' is an old palette color with no role of its own, used as the `bg` prop. A dark navy fill is a dark area: make it dark mode with `<ColorMode mode="dark" bg="surface-default">`, say why in a comment, and remove this fill. */ bg="navy" />;
export const c = <Alias /* color-roles: 'navy' is an old palette color with no role of its own, used as the `bg` prop. A dark navy fill is a dark area: make it dark mode with `<ColorMode mode="dark" bg="surface-default">`, say why in a comment, and remove this fill. */ bg="navy" />;
export const d = <Div bg="navy" />;
export const e = <Gamut.Box /* color-roles: 'navy' is an old palette color with no role of its own, used as the `bg` prop. A dark navy fill is a dark area: make it dark mode with `<ColorMode mode="dark" bg="surface-default">`, say why in a comment, and remove this fill. */ bg="navy" />;
export const f = <Tabs.Item /* color-roles: 'navy' is an old palette color with no role of its own, used as the `bg` prop. A dark navy fill is a dark area: make it dark mode with `<ColorMode mode="dark" bg="surface-default">`, say why in a comment, and remove this fill. */ bg="navy" />;
export const g = <Thing.Item /* color-roles: 'navy' is an old palette color with no role of its own, used as the `bg` prop. A dark navy fill is a dark area: make it dark mode with `<ColorMode mode="dark" bg="surface-default">`, say why in a comment, and remove this fill. */ bg="navy" />;
export const h = <Box style={{ color: 'navy' }} />;
export const i = <Box variant={{ /* color-roles: 'navy' is an old palette color with no role of its own, used as the `bg` value. A dark navy fill is a dark area: make it dark mode with `<ColorMode mode="dark" bg="surface-default">`, say why in a comment, and remove this fill. */ bg: 'navy' }} />;
export const j = <Unknown /* color-roles: 'navy' is an old palette color with no role of its own, used as the `bg` prop. A dark navy fill is a dark area: make it dark mode with `<ColorMode mode="dark" bg="surface-default">`, say why in a comment, and remove this fill. */ bg="navy" />;
export const k = <Wrapped /* color-roles: 'navy' is an old palette color with no role of its own, used as the `bg` prop. A dark navy fill is a dark area: make it dark mode with `<ColorMode mode="dark" bg="surface-default">`, say why in a comment, and remove this fill. */ bg="navy" />;
export const l = <svg xlink:data={'navy'} />;

export const m = css({ color: ('surface-current' as any)! });
export const n = variant({ variants: { a: { bg: 'surface-default' } } });
export const o = css({ [dynamicKey]: 'navy' });
export const p = css({ bg: [/* color-roles: 'navy' is an old palette color with no role of its own, used as the `bg` value. A dark navy fill is a dark area: make it dark mode with `<ColorMode mode="dark" bg="surface-default">`, say why in a comment, and remove this fill. */ 'navy', 'surface-default'] });
export const q = css({ color: `${'navy'}` });
export const r = css({ bg: { base: /* color-roles: 'navy' is an old palette color with no role of its own, used as the `bg` value. A dark navy fill is a dark area: make it dark mode with `<ColorMode mode="dark" bg="surface-default">`, say why in a comment, and remove this fill. */ 'navy', md: 'surface-raised' } });
