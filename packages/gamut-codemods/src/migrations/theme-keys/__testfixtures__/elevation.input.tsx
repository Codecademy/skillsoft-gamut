import { Theme, useTheme } from '@emotion/react';
import styled from '@emotion/styled';
import { themed } from '@skillsoft/gamut-styles';

const Lifted = styled.div`
  box-shadow: ${({ theme }) => theme.elevation['hover-shadow']};
  transform: ${({ theme }) => theme.elevation['hover-transform']};
`;

const Mirrored = styled.div(({ theme }) => ({
  boxShadow: theme?.elevation?.['hoverMirrored-shadow'],
}));

export const useShadows = (state: string) => {
  const theme = useTheme();
  const { elevation } = theme;
  return {
    rest: theme.elevation['rest-shadow'],
    dynamic: theme.elevation[`${state}-shadow`],
    themedShadow: themed('elevation.rest-shadow'),
    grouped: (theme as Theme).elevation['hover-shadow'],
    wrapped: (theme.elevation)['hover-shadow'],
    quoted: theme["elevation"]["rest-shadow"],
    config: { elevation: 2 }.elevation,
  };
};
