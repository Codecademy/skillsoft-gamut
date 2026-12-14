import styled from '@emotion/styled';
import { Card, ProgressBar, Tabs } from '@skillsoft/gamut';
import { Card as DeepCard } from '@skillsoft/gamut/dist/Card';
import { Card as OtherCard } from './OtherCard';

const FeaturedCard = styled(Card)``;

export const Cards = ({ featured, tone }: { featured: boolean; tone: 'white' }) => (
  <>
    <Card variant="default">White</Card>
    <Card variant="default">Beige</Card>
    <Card /* color-roles: Card's 'navy' variant was a dark card. It becomes 'default', which follows the page and renders light. If it should stay dark, wrap it in <ColorMode mode="dark" bg="surface-default">. */ variant="default">Navy</Card>
    <Card variant={featured ? 'brand' : 'default'}>Yellow</Card>
    <Card /* color-roles: Card's 'hyper' variant was a dark card. It becomes 'brand', which follows the page and renders light. If it should stay dark, wrap it in <ColorMode mode="dark" bg="surface-default">. */ variant="brand">Hyper</Card>
    <Card variant={tone}>From a variable</Card>
    <FeaturedCard variant="default">Wrapped</FeaturedCard>
    <DeepCard variant="default">Deep import</DeepCard>
    <OtherCard variant="white">Not gamut's</OtherCard>
    <Tabs /* color-roles: Tabs' 'block' variant no longer draws its own dark background; it follows the page and renders light. If it should stay dark, wrap it in <ColorMode mode="dark" bg="surface-default">. */ variant="block" />
    <Tabs variant="standard" />
    <ProgressBar percent={40} /* color-roles: ProgressBar's 'blue' variant now renders the same as 'default': a text-default bar on a sunken track. Drop it. If the old dark track was intended, wrap the bar in <ColorMode mode="dark" bg="surface-default">. */ variant="blue" />
  </>
);
