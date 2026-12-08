import type { Slot } from './themeInput';
import { SLOTS } from './themeInput';
import type { Grade, Ramp } from './ramp';
import { GRADES } from './ramp';
import type { Ref } from './roles';
import { MODES, ROLES } from './roles';
import type { ColorSystem, ResolvedValue } from './system';

/*
 * The inverse of valueKey: `palette-primary-800-a12` is primary 800 at 12%,
 * and `black-a24` is the boundary black at 24%.
 */
const refFromKey = (
  key: string
): Pick<ResolvedValue, 'alpha'> & { ref: Ref } => {
  const palette = key.match(/^palette-(.+)-(\d+)(?:-a(\d+))?$/);
  if (palette) {
    return {
      ref: { slot: palette[1] as Slot, grade: Number(palette[2]) as Grade },
      alpha: palette[3] === undefined ? undefined : Number(palette[3]) / 100,
    };
  }
  const boundary = key.match(/^(white|black)(?:-a(\d+))?$/);
  if (!boundary) throw new Error(`Not a color key: ${key}`);
  return {
    ref: boundary[1] as Ref,
    alpha: boundary[2] === undefined ? undefined : Number(boundary[2]) / 100,
  };
};

/*
 * Drops every /* ... *\/ comment. Plain string search, not a regex: the regex
 * version backtracked on long lines (CodeQL).
 */
const stripComments = (text: string): string => {
  let out = '';
  let rest = text;
  for (let open = rest.indexOf('/*'); open !== -1; open = rest.indexOf('/*')) {
    const close = rest.indexOf('*/', open + 2);
    out += rest.slice(0, open);
    rest = close === -1 ? '' : rest.slice(close + 2);
  }
  return out + rest;
};

/* Reads the `--name: value;` declarations out of one block's body. */
const declarations = (body: string): Record<string, string> => {
  const out: Record<string, string> = {};
  for (const decl of body.split(';')) {
    const colon = decl.indexOf(':');
    if (colon === -1) continue;
    const name = decl.slice(0, colon).trim().split(/\s+/).pop()!;
    if (name.startsWith('--')) out[name] = decl.slice(colon + 1).trim();
  }
  return out;
};

/*
 * Reads a theme's tokens.css back into a ColorSystem-shaped object: palette
 * values from the `[data-gamut-theme]` block, and each role's var() resolved inside
 * its mode block. The generator re-runs every check on the result, so what
 * ships is what was checked, whatever Style Dictionary did to the values
 * (rounding, references) on the way out.
 */
export const parseTokensCss = (
  css: string,
  source: ColorSystem
): ColorSystem => {
  /* The block's own brace is the chunk's last: `@layer` braces come before it. */
  const blocks = stripComments(css)
    .split('}')
    .flatMap((chunk) => {
      const open = chunk.lastIndexOf('{');
      if (open === -1) return [];
      const selector = chunk
        .slice(0, open)
        .split(/[;\n{]/)
        .pop()!
        .trim();
      return [
        {
          selectors: selector.split(/,\s*/),
          decls: declarations(chunk.slice(open + 1)),
        },
      ];
    });
  const block = (selector: string) => {
    const found = blocks.find((b) => b.selectors.includes(selector));
    if (!found) throw new Error(`tokens.css has no ${selector} block`);
    return found.decls;
  };
  const palette = block(`[data-gamut-theme="${source.themeInput.name}"]`);
  const oklch = (value: string) => {
    const m = value.match(
      /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)$/
    );
    if (!m) throw new Error(`not an oklch() value: ${value}`);
    return {
      l: Number(m[1]),
      c: Number(m[2]),
      h: Number(m[3]),
      alpha: m[4] === undefined ? undefined : Number(m[4]),
    };
  };

  const ramps = Object.fromEntries(
    SLOTS.map((slot: Slot) => [
      slot,
      Object.fromEntries(
        GRADES.map((grade) => {
          const p = oklch(palette[`--color-palette-${slot}-${grade}`]);
          return [grade, { grade, l: p.l, c: p.c, h: p.h, hex: '' }];
        })
      ),
    ])
  ) as Record<Slot, Ramp>;

  const roles = Object.fromEntries(
    MODES.map((mode) => {
      const decls = block(`[data-color-mode="${mode}"]`);
      return [
        mode,
        Object.fromEntries(
          ROLES.map((r) => {
            const ref =
              decls[`--color-${r.token}`]?.match(/^var\((--[\w-]+)\)$/);
            if (!ref) throw new Error(`${r.token} (${mode}) is not a var()`);
            const key = ref[1].replace(/^--color-/, '');
            const value: ResolvedValue = {
              ...oklch(palette[ref[1]]),
              hex: '',
              key,
              ...refFromKey(key),
            };
            return [r.token, value];
          })
        ),
      ];
    })
  ) as ColorSystem['roles'];

  return { ...source, ramps, roles };
};

/* Every role, in both modes, whose parsed value or reference isn't the source's. */
export const roundTripMisses = (
  parsed: ColorSystem,
  source: ColorSystem
): string[] => {
  const misses: string[] = [];
  for (const mode of MODES) {
    for (const r of ROLES) {
      const a = parsed.roles[mode][r.token];
      const b = source.roles[mode][r.token];
      const same =
        a.key === b.key &&
        a.l === b.l &&
        a.c === b.c &&
        a.h === b.h &&
        a.alpha === b.alpha;
      if (!same) misses.push(`${r.token} (${mode})`);
    }
  }
  return misses;
};
