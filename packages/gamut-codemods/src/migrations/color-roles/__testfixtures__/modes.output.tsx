import styled from '@emotion/styled';
import { useColorModes, useTheme } from '@skillsoft/gamut-styles';

export const Swatch = styled.div`
  color: ${({ theme }) => theme.modes.dark['text-default']};
  background-color: ${({ theme }) => theme.modes[theme.mode]['surface-current']};
`;

export const Hooked = () => {
  const [mode, active, modes, getColorValue] = useColorModes();
  const { light } = useTheme().modes;
  const { 'text-default': text } = modes.dark;
  return {
    ink: active['text-default'],
    page: light['surface-default'],
    heading: text,
    contrast: getColorValue('text-subtle'),
    raw: useTheme()._getColorValue('action-primary'),
    hex: /* color-roles: 'navy-900' is an old palette color with no role of its own, used as a getColorValue() lookup for `hex`. Pick the role for its job: the Color system page in the Gamut docs, “Pick a role by its job”, or the component map in @skillsoft/gamut-codemods (dist/presets/color-roles/componentMap.js). */ getColorValue('navy-900'),
    other: /* color-roles: 'background' splits into surface-raised | surface-default. Anything that sits on the page (card, input, menu, popover, dialog) takes `surface-raised`. Where `background` fills the page itself, it is `surface-default`. */ useColorModes()[1]['background'],
    mode,
  };
};

/* Not a theme: left alone. */
const modes = { dark: { text: 'x' } };
export const local = modes.dark.text;
