import { createTheme, gamutTheme } from '@skillsoft/gamut-styles';

export const theme = createTheme(gamutTheme).addColorModes('dark', {
  dark: {
    border: { /* color-roles: 'border-primary' splits into border-default | border-subtle. A border that carries meaning (field outline, control stroke, a container that needs an edge to be seen) is `border-default`. A border that only decorates or backs up a shadow (card hairline, table rule, the edge of a menu, popover, toast or dialog) is `border-subtle`. */ primary: 'white-200', secondary: 'border-default', /* color-roles: 'border-tertiary' splits into border-subtle | border-strong. A divider or card hairline is `border-subtle`. Where it marks an active field or a selected row, it is `border-strong`. Gamut’s own two usages, the FeatureShimmer edge and the List scroll shadow, are both `border-subtle`. Core resolves it to a light navy and Percipio to a dark one, so check each app usage for which it meant. */ tertiary: 'white-100', /* color-roles: 'border-disabled' splits into border-default | action-disabled. A disabled control with an `action-disabled` fill (button, tag) keeps its outline at `border-default`. A disabled field has no such fill, so its outline is `action-disabled`, the same color as its label and value. */ disabled: 'white-100' },
  },
});
