import { Box, GridBox, Text } from '@skillsoft/gamut';
import { Fragment, ReactNode } from 'react';

/*
 * Story-level `globals` for a component's four a11y grid stories. The theme
 * decorator reads `theme` and `colorMode` from them, so each grid renders on
 * that theme's surface in that mode.
 */
export const a11yGridGlobals = {
  gamutLight: { theme: 'gamut', colorMode: 'light' },
  gamutDark: { theme: 'gamut', colorMode: 'dark' },
  codecademyLight: { theme: 'codecademy', colorMode: 'light' },
  codecademyDark: { theme: 'codecademy', colorMode: 'dark' },
} as const;

export interface A11yGridRow {
  label: string;
  // Keyed by column; leave out a column the row's combination doesn't support.
  cells: Partial<Record<string, ReactNode>>;
}

export interface A11yGridProps {
  columns: string[];
  rows: A11yGridRow[];
}

/**
 * Lays out every value of a component for axe: a header row of `columns`, then
 * one labelled row per entry in `rows`. Only test-only a11y grid stories use it.
 */
export const A11yGrid: React.FC<A11yGridProps> = ({ columns, rows }) => (
  <GridBox
    alignItems="center"
    columnGap={32}
    gridAutoRows="minmax(3rem, auto)"
    gridTemplateColumns={`max-content repeat(${columns.length}, max-content)`}
    justifyItems="start"
    p={32}
    rowGap={16}
  >
    <Box />
    {columns.map((column) => (
      <Text fontWeight="title" key={column}>
        {column}
      </Text>
    ))}
    {rows.map(({ label, cells }) => (
      <Fragment key={label}>
        <Text fontSize={14}>{label}</Text>
        {columns.map((column) => (
          <Box key={column}>{cells[column]}</Box>
        ))}
      </Fragment>
    ))}
  </GridBox>
);

/*
 * Builds one of a component's four a11y grid stories: its `globals` and a
 * `render` of `grid`. It can't add the `test-only` tag, because Storybook
 * reads `tags` from the story file without running it; write the tag in the
 * story itself, or on the meta of a file that holds only grids.
 */
export const a11yGridStory = (
  mode: keyof typeof a11yGridGlobals,
  grid: A11yGridProps
) => ({
  globals: a11yGridGlobals[mode],
  render: () => <A11yGrid {...grid} />,
});
