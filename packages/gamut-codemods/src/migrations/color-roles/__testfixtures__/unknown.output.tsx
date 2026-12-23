import { Box, Text } from '@skillsoft/gamut';

export const Card = () => (
  <Box /* color-roles: `background="background-default"` and `bg` are both set on this element. Gamut has no `background` prop, so keep the one you mean and delete this comment. */ background="background-default" bg="transparent">
    <Text /* color-roles: 'text-bogus' isn't a color role or a known old color name, so the codemod doesn't map it. Pick the role for its job: the Color system page in the Gamut docs, “Pick a role by its job”, or the component map in @skillsoft/gamut-codemods (dist/presets/color-roles/componentMap.js). Then delete this comment. */ color="text-bogus">Uploaded</Text>
  </Box>
);
