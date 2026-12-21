import { Badge, Box } from '@skillsoft/gamut';

export const Avatar = ({ bg = 'navy-800', color = 'white' }) => (
  <Badge bg={bg} color={color}>x</Badge>
);

export const Pill = ({ theme }) => (
  <Box bg={washBg('background-success', theme)}>pill</Box>
);

export const Accent = ({ tone }) => <Box color={pick(tone)}>x</Box>;

export const Brand = () => <Box bg="yellow">brand</Box>;
