import { Box, Text } from '@skillsoft/gamut';

export const Card = ({ active }: { active: boolean }) => (
  <Box bg="surface-default" borderColor={active ? 'border-default' : 'action-primary'}>
    <Text color="text-default" variant="primary">
      Title
    </Text>
    <Text color="action-neutral">Not a variant: secondary is a color here.</Text>
    <Box bg={{ _: 'state-selected', md: 'surface-success' }} />
    <Box textColor={active && 'text-error'} />
    <Box /* color-roles: 'navy' is an old palette color with no role of its own, used as the `bg` prop. A dark navy fill is a dark area: make it dark mode with `<ColorMode mode="dark" bg="surface-default">`, say why in a comment, and remove this fill. */ bg="navy" />
    <Box bg="surface-raised" color="currentColor" />
  </Box>
);
