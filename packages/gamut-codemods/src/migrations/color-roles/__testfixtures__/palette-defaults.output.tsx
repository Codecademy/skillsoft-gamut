import { Box, Text } from '@skillsoft/gamut';

export const Status = () => (
  <Box bg="surface-error" borderColor="text-success">
    <Text color="text-error">Failed</Text>
    <Text textColor="text-success">Passed</Text>
    <Box bg="surface-raised" borderColor="border-subtle" />
    <Box bg="surface-default" />
    <Box /* color-roles: 'navy-800' is an old palette color with no role of its own, used as the `bg` prop. A dark navy fill is a dark area: make it dark mode with `<ColorMode mode="dark" bg="surface-default">`, say why in a comment, and remove this fill. */ bg="navy-800" />
    <Text color="text-default">Heading</Text>
    <Box borderColor="border-default" />
    <Text /* color-roles: 'navy-300' is an old palette color with no role of its own, used as the `color` prop. Pick the role from design's component map (@skillsoft/gamut-system src/migration.ts, COMPONENTS). */ color="navy-300">Faint</Text>
    <Box bg="surface-default" />
    <Text color="text-inverse">On a dark area</Text>
    <Box /* color-roles: 'beige-0' is an old palette color with no role of its own, used as the `bg` prop. Pick the role from design's component map (@skillsoft/gamut-system src/migration.ts, COMPONENTS). */ bg="beige-0" />
  </Box>
);
