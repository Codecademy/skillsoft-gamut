export const A = styled.div`
  color: ${({ theme }) => /* color-roles: 'navy-300' is an old palette color with no role of its own, used as the `color` prop. Pick the role from design's component map (@skillsoft/gamut-system src/migration.ts, COMPONENTS). */ theme.colors['navy-300']};
`;

export const B = () => <Text /* color-roles: 'text-bogus' isn't a color role or a known old color name, so the codemod doesn't map it. Pick the role from design's component map, then delete this comment. */ color="text-bogus">x</Text>;
