import type { Theme } from '@emotion/react';
import type { Path, PathValue } from '@skillsoft/variance';
import get from 'lodash/get';

/**
 * Creates a function that will look up the a design token from the `theme` context of a
 * tyled component or a component that accepts theme as a prop.
 *
 * @param path Valid path for current theme
 * @returns A function that accepts an object with a keyof `theme` and looks up the
 *  value at supplied path parameter
 */

/*
 * `depth` is left out because `Path` over the whole theme is already near
 * TypeScript's instantiation limit; read it from `theme.depth` instead.
 */
export type SafeThemeValues = Omit<
  Theme,
  '_variables' | '_tokens' | '_getColorValue' | 'modes' | 'depth'
>;

export function themed<P extends Path<SafeThemeValues>>(
  path: P
): (props: { theme: Theme }) => PathValue<SafeThemeValues, P> {
  return ({ theme }) => get(theme, path as string);
}
