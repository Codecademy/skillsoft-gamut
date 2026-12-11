import { useTheme } from '@emotion/react';
import styled from '@emotion/styled';
import { themed } from '@skillsoft/gamut-styles';

const Lifted = styled.div`
  box-shadow: ${({ theme }) => theme.depth['low-hover']};
  transform: ${({ theme }) => theme.elevation['hover-transform']};
`;

const Mirrored = styled.div(({ theme }) => ({
  boxShadow: theme?.depth?.['low-hover'],
}));

export const useShadows = (state: string) => {
  const theme = useTheme();
  const { elevation } = theme;
  return {
    rest: theme.depth.low,
    dynamic: theme.elevation[`${state}-shadow`],
    themedShadow: themed('elevation.rest-shadow'),
    config: { elevation: 2 }.elevation,
  };
};
