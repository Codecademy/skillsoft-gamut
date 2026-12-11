import styled from '@emotion/styled';
import { CheckerDense, CheckerLoose, CheckerRegular } from '@skillsoft/gamut-patterns';
import { Card as GamutCard, CardProps } from '@skillsoft/gamut';

const StyledPattern = styled(CheckerDense)`
  opacity: 0.5;
`;

const SharedPattern = styled(CheckerRegular)``;

export const Shared = () => <SharedPattern />;

export const Cards = ({
  framed,
  shadow,
}: {
  framed: boolean;
  shadow: CardProps['shadow'];
}) => (
  <>
    <GamutCard shadow="outline">Outline</GamutCard>
    <GamutCard shadow={'none'} isInteractive>
      None
    </GamutCard>
    <GamutCard
      shadow="patternLeft"
      pattern={CheckerLoose}
      isInteractive
    >
      Pattern
    </GamutCard>
    <GamutCard shadow="patternLeft" pattern={StyledPattern}>
      Styled pattern
    </GamutCard>
    <GamutCard pattern={SharedPattern}>Shared pattern</GamutCard>
    <GamutCard shadow="patternRight">Mirrored</GamutCard>
    <GamutCard shadow={false}>Off</GamutCard>
    <GamutCard shadow={shadow}>Forwarded</GamutCard>
    <GamutCard shadow={framed ? 'outline' : 'none'}>Dynamic</GamutCard>
    <GamutCard>Plain</GamutCard>
  </>
);
