import styled from '@emotion/styled';
import { Card, ProgressBar, Tabs } from '@skillsoft/gamut';
import { Card as DeepCard } from '@skillsoft/gamut/dist/Card';
import { Card as OtherCard } from './OtherCard';

const FeaturedCard = styled(Card)``;

export const Cards = ({ featured, tone }: { featured: boolean; tone: 'white' }) => (
  <>
    <Card variant="white">White</Card>
    <Card variant="beige">Beige</Card>
    <Card variant="navy">Navy</Card>
    <Card variant={featured ? 'yellow' : 'default'}>Yellow</Card>
    <Card variant="hyper">Hyper</Card>
    <Card variant={tone}>From a variable</Card>
    <FeaturedCard variant="beige">Wrapped</FeaturedCard>
    <DeepCard variant="white">Deep import</DeepCard>
    <OtherCard variant="white">Not gamut's</OtherCard>
    <Tabs variant="block" />
    <Tabs variant="standard" />
    <ProgressBar percent={40} variant="blue" />
    <ProgressBar percent={60} variant="yellow" />
    <ProgressBar percent={20} variant={tone} />
    <ProgressBar
      percent={80}
      variant={featured ? 'yellow' : 'default'}
    />
  </>
);
