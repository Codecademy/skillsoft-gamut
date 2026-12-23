import styled from '@emotion/styled';

/*
  Comments an earlier run left. Where this run picks a role, its comment
  goes. Where the name still needs a person, or the comment is for another
  name, it stays.
*/
export const Panel = styled.div`
  background: ${({ theme }) =>
    /* color-roles: 'white' is an old palette color with no role of its own, used as a theme.colors lookup. Pick the role for its job: the Color system page in the Gamut docs, “Pick a role by its job”, or the component map in @skillsoft/gamut-codemods (dist/presets/color-roles/componentMap.js). */ theme
      .colors.white};
  border-color: ${({ theme }) => /* color-roles: 'navy-300' is an old palette color with no role of its own, used as a theme.colors lookup. Pick the role for its job: the Color system page in the Gamut docs, “Pick a role by its job”, or the component map in @skillsoft/gamut-codemods (dist/presets/color-roles/componentMap.js). */ theme.colors['navy-300']};
  box-shadow: 0 0 0 1px ${({ theme }) => /* color-roles: 'navy-300' is an old palette color with no role of its own, used as a theme.colors lookup. Pick the role for its job: the Color system page in the Gamut docs, “Pick a role by its job”, or the component map in @skillsoft/gamut-codemods (dist/presets/color-roles/componentMap.js). */ theme.colors['navy-300']};
  color: ${({ theme }) => /* color-roles: 'gray-600' is an old palette color with no role of its own, used as a theme.colors lookup. Pick the role for its job: the Color system page in the Gamut docs, “Pick a role by its job”, or the component map in @skillsoft/gamut-codemods (dist/presets/color-roles/componentMap.js). */ theme.colors['navy-800']};
`;

export const Inked = styled.p/* color-roles: 'red' is an old palette color with no role of its own, used as a CSS variable. Pick the role for its job: the Color system page in the Gamut docs, “Pick a role by its job”, or the component map in @skillsoft/gamut-codemods (dist/presets/color-roles/componentMap.js). */ `
  color: var(--color-red);
`;

export const Mixed = styled.p/* color-roles: 'navy-300' is an old palette color with no role of its own, used as a CSS variable. Pick the role for its job: the Color system page in the Gamut docs, “Pick a role by its job”, or the component map in @skillsoft/gamut-codemods (dist/presets/color-roles/componentMap.js). */ `
  color: var(--color-red);
  box-shadow: 0 0 0 1px var(--color-navy-300);
`;
