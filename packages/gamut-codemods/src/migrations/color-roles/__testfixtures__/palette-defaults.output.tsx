import { Box, Text } from '@skillsoft/gamut';

export const Status = () => (
  <Box bg="surface-error" borderColor="text-success">
    <Text color="text-error">Failed</Text>
    <Text textColor="text-success">Passed</Text>
    <Box bg="surface-raised" borderColor="border-subtle" />
    <Box bg="surface-default" />
    <Box bg="palette-neutral-dark-1000" />
    <Text color="text-default">Heading</Text>
    <Box borderColor="border-default" />
    <Text /* color-roles: 'navy-300' is an old palette color with no role of its own, used as the `color` prop. Pick the role for its job: the Color system page in the Gamut docs, “Pick a role by its job”, or the component map in @skillsoft/gamut-codemods (dist/presets/color-roles/componentMap.js). */ color="navy-300">Faint</Text>
    <Box bg="surface-default" />
    <Text color="text-inverse">On a dark area</Text>
    <Box /* color-roles: 'beige-0' is an old palette color with no role of its own, used as the `bg` prop. Pick the role for its job: the Color system page in the Gamut docs, “Pick a role by its job”, or the component map in @skillsoft/gamut-codemods (dist/presets/color-roles/componentMap.js). */ bg="beige-0" />
  </Box>
);
