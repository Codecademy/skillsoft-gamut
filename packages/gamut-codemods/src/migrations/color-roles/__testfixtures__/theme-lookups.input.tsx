import styled from '@emotion/styled';
import { Icon } from '@skillsoft/gamut';
import { css, themed, useTheme } from '@skillsoft/gamut-styles';

import { colors as swatches } from './swatches';

/* A dark fill has no default: marked, and the message names the property. */
export const NavBar = styled.aside`
  background-color: ${({ theme }) => theme.colors.navy};
  color: ${({ theme }) => theme.colors.navy};
  border: 1px solid ${(props) => props.theme.colors['navy-300']};
  background: ${({ theme }) => theme.colors['navy-100']};
  border-color: ${themed('colors.red')};
  box-shadow: 0 0 0 1px ${({ theme }) => theme.colors['navy-300']};
`;

/* Inside a function the color is one stop of something else: marked. */
export const Fade = styled.div`
  background: linear-gradient(${({ theme }) => theme.colors['navy-100']}, transparent);
`;

export const Link = styled.a`
  color: ${themed('colors.hyper')};
  &:hover {
    color: ${({ theme }) => (theme.colors ? theme.colors.text : 'inherit')};
  }
`;

export const styles = ({ theme }: { theme: any }) =>
  css({ backgroundColor: theme.colors['gray-100'], color: theme.colors.hyper });

export const Aliased = ({ theme }: { theme: any }) => {
  const c = theme.colors;
  return { color: c.navy, borderColor: c['navy-300'] };
};

export const Destructured = styled.span`
  color: ${({ theme: { colors } }) => colors['red-500']};
`;

export const Hooked = () => {
  const { colors } = useTheme();
  const { text, navy: heading } = useTheme().colors;
  return (
    <>
      <Icon color={colors.navy} />
      <span style={{ color: useTheme().colors.hyper, fill: heading, stroke: text }} />
    </>
  );
};

/* Not the theme: left alone. */
export const swatch = swatches.navy;

export const Vars = styled.div`
  color: var(--color-red);
  box-shadow: 0 0 0 1px var(--color-navy-300);
`;
export const panel = { backgroundColor: 'var(--color-navy-100)' };
