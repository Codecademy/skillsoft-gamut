import { converter, differenceCiede2000, formatHex } from 'culori';

import type { Grade, Ramp } from './ramp';
import { generateRamp, GRADES, oklchToHex } from './ramp';
import type { Gradient, Mode, Ref, Role, RoleValue } from './roles';
import { MODES, ROLES } from './roles';
import type {
  ResolvedThemeInput,
  RoleOverride,
  Slot,
  ThemeInput,
  ThemeOverrides,
} from './themeInput';
import {
  NEUTRAL_SLOTS,
  resolveThemeInput,
  SLOTS,
  sourceHexes,
} from './themeInput';

/*
 * A theme in, a fully resolved color system out. Pure: no React, no Emotion,
 * no DOM. The build script calls it today; a server or runtime can call it
 * later for tenant themes without a rewrite.
 */

export interface Color {
  l: number;
  c: number;
  h: number;
  alpha?: number;
  hex: string;
}

export interface ResolvedValue extends Color {
  /* The palette key this value comes from, e.g. `palette-primary-800`. */
  key: string;
  /* The reference and alpha after theme overrides, not the mode's default. */
  ref: Ref;
}

export interface ColorSystem {
  themeInput: ResolvedThemeInput;
  ramps: Record<Slot, Ramp>;
  /* Every opaque primitive, keyed as the theme and CSS name it. */
  palette: Record<string, Color>;
  roles: Record<Mode, Record<string, ResolvedValue>>;
  /* Each gradient role's circles, after the theme's gradient overrides. */
  gradients: Record<Mode, Record<string, Gradient>>;
}

const deltaE2000 = differenceCiede2000();
const toOklch = converter('oklch');

export const BOUNDARY: Record<'white' | 'black', Color> = {
  white: { l: 1, c: 0, h: 0, hex: '#ffffff' },
  black: { l: 0, c: 0, h: 0, hex: '#000000' },
};

export const paletteKey = (ref: Ref): string =>
  typeof ref === 'string' ? ref : `palette-${ref.slot}-${ref.grade}`;

/* `palette-primary-600` at 6% → `palette-primary-600-a6`. */
export const valueKey = ({ ref, alpha }: RoleValue): string =>
  alpha === undefined
    ? paletteKey(ref)
    : `${paletteKey(ref)}-a${Math.round(alpha * 100)}`;

/*
 * A role's value in one mode after the theme's role overrides. Role overrides
 * repoint a role in one mode: a bare ref keeps the role's alpha, and
 * `{ ref, alpha }` replaces it.
 */
export const roleValueFor = (
  overrides: ThemeOverrides | undefined,
  role: Role,
  mode: Mode
): RoleValue => {
  const o = (
    overrides?.roles?.[mode] as Record<string, RoleOverride> | undefined
  )?.[role.token];
  if (!o) return role[mode];
  return typeof o === 'object' && 'alpha' in o
    ? { ref: o.ref, alpha: o.alpha }
    : { ...role[mode], ref: o };
};

/* 0.07 * 100 is 7.000000000000001, so whole within a hair. */
const wholePercent = (alpha: number) =>
  alpha >= 0 &&
  alpha <= 1 &&
  Math.abs(alpha * 100 - Math.round(alpha * 100)) < 1e-9;

export const createColorSystem = (input: ThemeInput): ColorSystem => {
  const themeInput = resolveThemeInput(input);

  const ramps = Object.fromEntries(
    SLOTS.map((slot) => [
      slot,
      generateRamp(themeInput.hues[slot], NEUTRAL_SLOTS.includes(slot)),
    ])
  ) as Record<Slot, Ramp>;

  /*
   * Palette overrides, at the precision tokens.css prints (L and C to 4
   * places, H to 2), so the emitted value is the measured one. C is rounded,
   * not floored like a generated rung: the source is already in sRGB, and
   * flooring nudges an edge-of-gamut color like #FFD300 off its hex. Guarded:
   * the rounded value has to land back on the same hex.
   */
  const paletteOverrides = Object.entries(input.overrides?.palette ?? {});
  for (const [key, value] of paletteOverrides) {
    const [, slot, g] = /^(.+)-(\d+)$/.exec(key)!;
    const grade = Number(g) as Grade;
    if (!SLOTS.includes(slot as Slot) || !GRADES.includes(grade)) {
      throw new Error(`${themeInput.name}: no palette rung ${key}`);
    }
    const hex = formatHex(value)!;
    const exact = toOklch(hex)!;
    const rung = {
      grade,
      l: Number(exact.l.toFixed(4)),
      c: Number(exact.c.toFixed(4)),
      h: Number((exact.h ?? themeInput.hues[slot as Slot]).toFixed(2)),
      hex,
    };
    if (oklchToHex(rung.l, rung.c, rung.h) !== hex) {
      throw new Error(
        `${themeInput.name}: ${key} ${hex} doesn't survive 4-dp OKLCH`
      );
    }
    ramps[slot as Slot][grade] = rung;
  }
  if (input.overrides) {
    themeInput.overrides = {
      ...input.overrides,
      palette: Object.fromEntries(
        paletteOverrides.map(([k, v]) => [k, formatHex(v)!])
      ),
    };
  }

  const sources = Object.entries(sourceHexes(input)) as [Slot, string][];
  if (sources.length) {
    themeInput.sources = Object.fromEntries(
      sources.map(([slot, hex]) => {
        const [nearest, deltaE] = GRADES.map(
          (g) => [g, deltaE2000(hex, ramps[slot][g].hex)] as const
        ).reduce((a, b) => (b[1] < a[1] ? b : a));
        return [slot, { hex, nearest, deltaE: Number(deltaE.toFixed(2)) }];
      })
    );
  }

  const palette: Record<string, Color> = { ...BOUNDARY };
  for (const slot of SLOTS) {
    for (const grade of GRADES) {
      const { l, c, h, hex } = ramps[slot][grade];
      palette[paletteKey({ slot, grade })] = { l, c, h, hex };
    }
  }

  const resolve = (value: RoleValue): ResolvedValue => {
    const base = palette[paletteKey(value.ref)];
    return value.alpha === undefined
      ? { ...base, key: valueKey(value), ref: value.ref }
      : { ...base, alpha: value.alpha, key: valueKey(value), ref: value.ref };
  };

  /*
   * Every role override has to name a real role. An alpha has to be a whole
   * percent: variable names carry it as one (`-a13`), so 0.125 and 0.13
   * would share a name.
   */
  const roleOverrides = input.overrides?.roles ?? {};
  for (const [mode, tokens] of Object.entries(roleOverrides)) {
    for (const [token, o] of Object.entries(tokens ?? {})) {
      if (!ROLES.some((r) => r.token === token)) {
        throw new Error(
          `${themeInput.name}: no role ${token} to override (${mode})`
        );
      }
      if (typeof o === 'object' && 'alpha' in o && !wholePercent(o.alpha)) {
        throw new Error(
          `${themeInput.name}: ${token} (${mode}) alpha ${o.alpha} has to be a whole percent from 0 to 1, such as 0.12`
        );
      }
    }
  }
  const roles = Object.fromEntries(
    MODES.map((mode) => [
      mode,
      Object.fromEntries(
        ROLES.map((r: Role) => [
          r.token,
          resolve(roleValueFor(input.overrides, r, mode)),
        ])
      ),
    ])
  ) as ColorSystem['roles'];

  /* Gradient overrides move a gradient role's circles to another slot. */
  const gradientOverrides: Record<
    string,
    Partial<Record<Slot, Slot>> | undefined
  > = input.overrides?.gradients ?? {};
  for (const [token, slots] of Object.entries(gradientOverrides)) {
    if (!ROLES.some((r) => r.token === token && r.gradient)) {
      throw new Error(
        `${themeInput.name}: no gradient role ${token} to override`
      );
    }
    for (const [from, to] of Object.entries(slots ?? {})) {
      if (!SLOTS.includes(from as Slot) || !SLOTS.includes(to)) {
        throw new Error(`${themeInput.name}: ${token} moves ${from} to ${to}`);
      }
    }
  }
  const gradients = Object.fromEntries(
    MODES.map((mode) => [
      mode,
      Object.fromEntries(
        ROLES.filter((r) => r.gradient).map((r) => {
          const slots = gradientOverrides[r.token] ?? {};
          const circles = r.gradient![mode].circles.map((c) => {
            const to =
              typeof c.ref === 'string' ? undefined : slots[c.ref.slot];
            return to && typeof c.ref !== 'string'
              ? { ...c, ref: { ...c.ref, slot: to } }
              : c;
          });
          return [r.token, { circles }];
        })
      ),
    ])
  ) as ColorSystem['gradients'];

  return { themeInput, ramps, palette, roles, gradients };
};
