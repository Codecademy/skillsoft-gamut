import styled from '@emotion/styled';
import {
  boxShadow,
  createShadow,
  type ElevationState,
  theme,
} from '@skillsoft/gamut-styles';

export { coreElevation } from '@skillsoft/gamut-styles';

export const Raised = styled.div`
  ${boxShadow(2)}
`;

export const shadow = createShadow(3);
export const state: ElevationState = 'rest';
export const { colors } = theme;
