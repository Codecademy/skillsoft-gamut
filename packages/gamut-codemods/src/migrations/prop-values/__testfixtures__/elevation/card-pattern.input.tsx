import styled from '@emotion/styled';
import { Card } from '@skillsoft/gamut';
import { CheckerDense } from '@skillsoft/gamut-patterns';

const StyledPattern = styled(CheckerDense)`
  color: red;
`;

export const Feature = () => (
  <Card shadow="patternLeft" pattern={StyledPattern} p={16}>
    Feature
  </Card>
);
