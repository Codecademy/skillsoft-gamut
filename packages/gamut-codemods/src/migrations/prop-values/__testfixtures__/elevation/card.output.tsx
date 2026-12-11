import { CheckerLoose } from '@skillsoft/gamut-patterns';
import { Card as GamutCard } from '@skillsoft/gamut';

export const Cards = ({ framed }: { framed: boolean }) => (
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
    <GamutCard>Mirrored</GamutCard>
    <GamutCard shadow={framed ? 'outline' : 'none'}>Dynamic</GamutCard>
    <GamutCard>Plain</GamutCard>
  </>
);
