import { CheckerLoose } from '@skillsoft/gamut-patterns';
import { Card as GamutCard } from '@skillsoft/gamut';

export const Cards = ({ framed }: { framed: boolean }) => (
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
    <GamutCard shadow="patternRight">Mirrored</GamutCard>
    <GamutCard shadow={framed ? 'outline' : 'none'}>Dynamic</GamutCard>
    <GamutCard>Plain</GamutCard>
  </>
);
