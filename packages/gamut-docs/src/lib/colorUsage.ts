/*
 * What the Color usage page measures and draws, from the token data in
 * `colorTokens.ts`, so a ratio in a caption changes when the tokens do.
 */
import type { Mode } from './colorTokens';
import { contrastRatio, roleColor } from './colorTokens';

/* One role's contrast on another, such as `8.78:1`, with two decimals like the
   Tokens page. The two are in the same mode unless the background is given its
   own. */
export const ratioOn = (
  mode: Mode,
  ink: string,
  ground: string,
  groundMode: Mode = mode
) =>
  `${contrastRatio(roleColor(mode, ink), roleColor(groundMode, ground)).toFixed(
    2
  )}:1`;
