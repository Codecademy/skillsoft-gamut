import { Badge, Box } from '@skillsoft/gamut';

export const Avatar = ({ bg = 'palette-neutral-dark-1000', color = 'text-inverse' }) => (
  <Badge bg={bg} color={color}>x</Badge>
);

export const Pill = ({ theme }) => (
  <Box bg={/* color-roles: `washBg('background-success', theme)` is a color value the codemod can't follow. Check each value it can take and set the role by hand, then delete this comment. */ washBg(/* color-roles: 'background-success' is passed to a helper that reads theme.colors, so the codemod can't map it. Check the name the helper looks up. */ 'background-success', theme)}>pill</Box>
);

export const Accent = ({ tone }) => <Box color={/* color-roles: `pick(tone)` is a color value the codemod can't follow. Check each value it can take and set the role by hand, then delete this comment. */ pick(tone)}>x</Box>;

export const Brand = () => <Box /* color-roles: 'yellow' is an old palette color with no role of its own, used as the `bg` prop. In the component map: Badge's Accent variant, Fill slot: surface-brand. Pick the role for its job: the Color system page in the Gamut docs, “Pick a role by its job”, or the component map in @skillsoft/gamut-codemods (dist/presets/color-roles/componentMap.js). */ bg="yellow">brand</Box>;