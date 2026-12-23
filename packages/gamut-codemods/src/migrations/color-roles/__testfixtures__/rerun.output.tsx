import styled from '@emotion/styled';

/*
  Comments an earlier run left. Where this run picks a role, its comment
  goes. Where the name still needs a person, or the comment is for another
  name, it stays.
*/
export const Panel = styled.div`
  background: ${({ theme }) =>
    theme
      .colors['surface-raised']};
  border-color: ${({ theme }) => theme.colors['border-subtle']};
  box-shadow: 0 0 0 1px ${({ theme }) => /* color-roles: 'navy-300' is an old palette color with no role of its own, used as a theme.colors lookup. Pick the role for its job: the Color system page in the Gamut docs, “Pick a role by its job”, or the component map in @skillsoft/gamut-codemods (dist/presets/color-roles/componentMap.js). */ theme.colors['navy-300']};
  color: ${({ theme }) => /* color-roles: 'gray-600' is an old palette color with no role of its own, used as a theme.colors lookup. Pick the role for its job: the Color system page in the Gamut docs, “Pick a role by its job”, or the component map in @skillsoft/gamut-codemods (dist/presets/color-roles/componentMap.js). */ theme.colors['text-default']};
`;

export const Inked = styled.p`
  color: var(--color-text-error);
`;

export const Mixed = styled.p/* color-roles: 'navy-300' is an old palette color with no role of its own, used as a CSS variable. Pick the role for its job: the Color system page in the Gamut docs, “Pick a role by its job”, or the component map in @skillsoft/gamut-codemods (dist/presets/color-roles/componentMap.js). */ `
  color: var(--color-text-error);
  box-shadow: 0 0 0 1px var(--color-navy-300);
`;
