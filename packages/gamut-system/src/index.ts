/*
 * @skillsoft/gamut-system: build a gamut color theme at build time.
 *
 *   // acme.theme.ts
 *   import { defineTheme } from '@skillsoft/gamut-system';
 *   export default defineTheme({ name: 'acme', hues: { primary: '#0A5CFF' } });
 *
 *   gamut-system build acme.theme.ts            # writes ./acme/
 *   gamut-system build acme.theme.ts --watch    # regenerates on save
 *   gamut-system build acme.theme.ts --check    # CI: fails if ./acme/ is stale
 *
 * The output's `values.ts` goes to `buildTheme` in
 * `@skillsoft/gamut-styles`. Nothing here runs in the browser.
 */
import type { ThemeInput } from './themeInput';

/*
 * Types a theme and returns it unchanged. Typos in a slot, role or palette
 * rung fail to compile. Not generic on purpose: a generic parameter would
 * skip TypeScript's excess-property check, and `acent: '#f00'` would pass.
 */
export const defineTheme = (theme: ThemeInput): ThemeInput => theme;

export type {
  ThemeInput,
  ThemeOverrides,
  HueInput,
  ResolvedThemeInput,
  RoleOverride,
  Slot,
  Tier,
} from './themeInput';
export { DEFAULT_HUES, SLOTS } from './themeInput';
export type { Grade } from './ramp';
export { GRADES } from './ramp';
export type { Mode, Ref, Role, RoleToken, RoleValue } from './roles';
export { MODES, ROLE_TOKENS, ROLES } from './roles';
export type { ColorSystem } from './system';
export { createColorSystem } from './system';
export type { Check } from './validate';
export { validate } from './validate';
export type { GradientContrast } from './gradientContrast';
export { worstGradientContrast } from './gradientContrast';
export { TOKEN_MAP, validateMigration } from './migration';
export { probeTenant } from './probe';
export type { GeneratedTheme } from './generate';
export {
  ThemeCheckError,
  FILES,
  generateTheme,
  staleFiles,
  writeTheme,
} from './generate';

/* gamut's own themes, to extend: `{ ...gamutThemeInput, name: 'acme', hues: { ... } }`. */
export * from './themes';
