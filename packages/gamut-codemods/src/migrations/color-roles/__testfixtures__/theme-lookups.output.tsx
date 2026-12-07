import styled from '@emotion/styled';
import { Icon } from '@skillsoft/gamut';
import { css, themed, useTheme } from '@skillsoft/gamut-styles';

import { colors as swatches } from './swatches';

/* A dark fill has no default: marked, and the message names the property. */
export const NavBar = styled.aside`
  background-color: ${({ theme }) => /* color-roles: 'navy' is an old palette color with no role of its own, used as a theme.colors lookup for `background-color`. A dark navy fill is a dark area: make it dark mode with `<ColorMode mode="dark" bg="surface-default">`, say why in a comment, and remove this fill. */ theme.colors.navy};
  color: ${({ theme }) => theme.colors['text-default']};
  border: 1px solid ${(props) => props.theme.colors['border-subtle']};
  background: ${({ theme }) => theme.colors['surface-default']};
  border-color: ${themed('colors.text-error')};
  box-shadow: 0 0 0 1px ${({ theme }) => /* color-roles: 'navy-300' is an old palette color with no role of its own, used as a theme.colors lookup for `box-shadow`. Pick the role from design's component map (@skillsoft/gamut-system src/migration.ts, COMPONENTS). */ theme.colors['navy-300']};
`;

/* Inside a function the color is one stop of something else: marked. */
export const Fade = styled.div`
  background: linear-gradient(${({ theme }) => /* color-roles: 'navy-100' is an old palette color with no role of its own, used as a theme.colors lookup. Pick the role from design's component map (@skillsoft/gamut-system src/migration.ts, COMPONENTS). */ theme.colors['navy-100']}, transparent);
`;

export const Link = styled.a`
  color: ${themed('colors.action-primary')};
  &:hover {
    color: ${({ theme }) => (theme.colors ? theme.colors['text-default'] : 'inherit')};
  }
`;

export const styles = ({ theme }: { theme: any }) =>
  css({ backgroundColor: theme.colors['surface-default'], color: theme.colors['action-primary'] });

export const Aliased = ({ theme }: { theme: any }) => {
  const c = theme.colors;
  return { color: c['text-default'], borderColor: c['border-subtle'] };
};

export const Destructured = styled.span`
  color: ${({ theme: { colors } }) => colors['text-error']};
`;

export const Hooked = () => {
  const { colors } = useTheme();
  const { 'text-default': text, /* color-roles: 'navy' is an old palette color with no role of its own, used as a key destructured from theme.colors. Pick the role from design's component map (@skillsoft/gamut-system src/migration.ts, COMPONENTS). */ navy: heading } = useTheme().colors;
  return (
    <>
      <Icon color={colors['text-default']} />
      <span style={{ color: useTheme().colors['action-primary'], fill: heading, stroke: text }} />
    </>
  );
};

/* Not the theme: left alone. */
export const swatch = swatches.navy;

export const Vars = styled.div/* color-roles: 'navy-300' is an old palette color with no role of its own, used as a CSS variable for `box-shadow`. Pick the role from design's component map (@skillsoft/gamut-system src/migration.ts, COMPONENTS). */ `
  color: var(--color-text-error);
  box-shadow: 0 0 0 1px var(--color-navy-300);
`;
export const panel = { backgroundColor: 'var(--color-surface-default)' };
