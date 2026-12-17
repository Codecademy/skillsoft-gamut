import { Box, Card } from '@skillsoft/gamut';

const Lines = () => <Box position="absolute" zIndex={-1} />;

export const Nested = () => (
  <>
    <Card pattern={() => <Box zIndex={0} />}>Inline</Card>
    <Card pattern={Lines}>Declared</Card>
  </>
);
