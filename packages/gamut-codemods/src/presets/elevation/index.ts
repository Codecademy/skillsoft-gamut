import type { Preset } from '../../lib/types';
import { propValues } from '../../migrations/prop-values';
import { removedExports } from '../../migrations/removed-exports';
import { themeKeys } from '../../migrations/theme-keys';
import { manifest } from './manifest';

export const elevation: Preset = {
  name: 'elevation',
  description:
    "Raw z-index numbers move to zIndexes tokens, theme.elevation moves to theme.depth, and Card's shadow prop becomes a boolean outline prop.",
  manifest,
  migrations: [propValues, themeKeys, removedExports],
  checklist: [
    'Run your formatter and lint autofix.',
    'Type-check. Removed exports and theme keys show up as type errors wherever the codemod only warned.',
    'Work through the warnings above. Each raw zIndex number left in place now sits below every Gamut layer it used to clear.',
    'Turn on @skillsoft/gamut/no-raw-z-index and @skillsoft/gamut/no-raw-box-shadow (both in configs.recommended). The codemod converts only JSX props, and only warns about numeric zIndex in style objects; the rules also find z-index in styled() template strings and raw box-shadows.',
    "Check sticky headers and app bars: TableHeader now lifts to the low depth while rows scroll under it. To lift your own app bar the same way, use useScrolledUnder and useStickyLift: boxShadow={scrolledUnder && stickyLift ? 'low' : 'none'}.",
  ],
  conditionalChecklist: {},
};
