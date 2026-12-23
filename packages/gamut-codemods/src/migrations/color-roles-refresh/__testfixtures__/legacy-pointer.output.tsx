export const A = styled.div`
  color: ${({ theme }) => /* color-roles: 'navy-300' is an old palette color with no role of its own, used as the `color` prop. Pick the role for its job: the Color system page in the Gamut docs, “Pick a role by its job”, or the component map in @skillsoft/gamut-codemods (dist/presets/color-roles/componentMap.js). */ theme.colors['navy-300']};
`;

export const B = () => <Text /* color-roles: 'text-bogus' isn't a color role or a known old color name, so the codemod doesn't map it. Pick the role for its job: the Color system page in the Gamut docs, “Pick a role by its job”, or the component map in @skillsoft/gamut-codemods (dist/presets/color-roles/componentMap.js). Then delete this comment. */ color="text-bogus">x</Text>;