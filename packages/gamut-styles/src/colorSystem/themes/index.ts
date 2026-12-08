import { codecademyThemeInput } from './codecademy';
import { gamutThemeInput } from './gamut';

/*
 * Every theme the build emits. The default theme's palette sits on :root;
 * each other theme's palette applies under `[data-gamut-theme="<name>"]`. Roles
 * reference palette variables and map the same way for every theme, so
 * they're emitted once; a theme's role overrides go in their own block.
 */
export const DEFAULT_THEME_INPUT = gamutThemeInput;

export const THEME_INPUTS = [gamutThemeInput, codecademyThemeInput];
