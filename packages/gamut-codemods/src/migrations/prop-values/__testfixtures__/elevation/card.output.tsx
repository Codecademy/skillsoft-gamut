import styled from '@emotion/styled';
import { CheckerRegular } from '@skillsoft/gamut-patterns';
import { Card as GamutCard, CardProps } from '@skillsoft/gamut';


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
    <GamutCard outline>Outline</GamutCard>
    <GamutCard isInteractive>
      None
    </GamutCard>
    <GamutCard
      isInteractive
    >
      Pattern
    </GamutCard>
    <GamutCard>
      Styled pattern
    </GamutCard>
    <GamutCard>Shared pattern</GamutCard>
    <GamutCard>Mirrored</GamutCard>
    <GamutCard>Off</GamutCard>
    <GamutCard outline={shadow === 'outline'}>Forwarded</GamutCard>
    <GamutCard outline={(framed ? 'outline' : 'none') === 'outline'}>Dynamic</GamutCard>
    <GamutCard>Plain</GamutCard>
  </>
);
