import styled from '@emotion/styled';
import { useColorModes, useTheme } from '@skillsoft/gamut-styles';

export const Swatch = styled.div`
  color: ${({ theme }) => theme.modes.dark.text};
  background-color: ${({ theme }) => theme.modes[theme.mode]['background-current']};
`;

export const Hooked = () => {
  const [mode, active, modes, getColorValue] = useColorModes();
  const { light } = useTheme().modes;
  const { text } = modes.dark;
  return {
    ink: active.text,
    page: light['background-primary'],
    heading: text,
    contrast: getColorValue('text-secondary'),
    raw: useTheme()._getColorValue('primary'),
    hex: getColorValue('navy-900'),
    other: useColorModes()[1]['background'],
    mode,
  };
};

/* Not a theme: left alone. */
const modes = { dark: { text: 'x' } };
export const local = modes.dark.text;
