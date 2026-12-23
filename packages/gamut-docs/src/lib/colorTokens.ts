/*
 * The Gamut theme's color tokens, shaped for the Color > Tokens page.
 *
 * Everything here is read at build time from `@skillsoft/gamut-styles/tokens`,
 * the generated values the theme itself is built from, so the page can't
 * disagree with the code. Each role's usage line is the `$description` the
 * generator writes into the theme's DTCG JSON.
 *
 * The docs show the Gamut theme only.
 */
import {
  colorTheme,
  gradients,
  palette,
  roles,
} from '@skillsoft/gamut-styles/tokens';
import lightTokens from '@skillsoft/gamut-styles/tokens/gamut/light.tokens.json';

export type Mode = 'light' | 'dark';

export const MODES: readonly Mode[] = ['light', 'dark'];

export const MODE_LABELS: Record<Mode, string> = {
  light: 'Light',
  dark: 'Dark',
};

/* Role groups, in page order. `viz-seq` is split out of `viz` by name. */
export const ROLE_GROUPS = [
  'surface',
  'text',
  'border',
  'action',
  'state',
  'viz',
  'viz-seq',
  'shadow',
] as const;

export type RoleGroup = (typeof ROLE_GROUPS)[number];

export const FAMILIES = Object.keys(colorTheme.hues);

export const GRADES = [
  100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100,
] as const;

export interface ColorValue {
  oklch: string;
  /* Hex, or `rgba()` for a translucent color. */
  srgb: string;
}

export interface RoleModeValue extends ColorValue {
  /* The palette color the role points to in this mode, e.g.
     `palette-primary-800`. */
  ref: string;
  /* A gradient painted over the flat color, for the two brand surfaces, and
     the palette colors it's painted with. */
  gradient?: string;
  gradientRefs?: string[];
}

export interface Role {
  token: string;
  group: RoleGroup;
  usage: string;
  light: RoleModeValue;
  dark: RoleModeValue;
}

export interface PaletteColor extends ColorValue {
  token: string;
  /* `family` and `grade` are set for the 8 × 11 grid, not for white, black
     or the translucent steps. */
  family?: string;
  grade?: number;
  /* `gradient` is set where the role paints it in its gradient. */
  usedBy: { token: string; mode: Mode; gradient?: boolean }[];
}

const roleGroup = (token: string): RoleGroup => {
  if (token.startsWith('viz-seq-')) return 'viz-seq';
  return token.split('-')[0] as RoleGroup;
};

const usageFor = (token: string): string =>
  (lightTokens as Record<string, { $description?: string }>)[token]
    ?.$description ?? '';

/* The palette colors a gradient is painted with. Its CSS carries their OKLCH
   values, so they're found by value. */
const gradientRefs = (gradient: string): string[] => [
  ...new Set(
    [...gradient.matchAll(/oklch\(([^/)]+) \//g)].flatMap(([, lch]) =>
      Object.entries(palette)
        .filter(([, { oklch }]) => oklch === `oklch(${lch})`)
        .map(([token]) => token)
    )
  ),
];

const roleValue = (mode: Mode, token: string): RoleModeValue => {
  const value = (roles[mode] as Record<string, RoleModeValue>)[token];
  const gradient = (gradients[mode] as Record<string, string>)[token];
  return {
    ...value,
    ...(gradient && { gradient, gradientRefs: gradientRefs(gradient) }),
  };
};

/*
 * `surface-current` isn't in the generated roles: `buildTheme` adds it to the
 * theme with `surface-default`'s color, and `Background` and `ColorMode` set
 * it to the color they paint.
 */
const SURFACE_CURRENT: Role = {
  token: 'surface-current',
  group: 'surface',
  usage:
    'The color of the surface something sits on. It starts as `surface-default`, and `Background` sets it to the color it paints.',
  light: roleValue('light', 'surface-default'),
  dark: roleValue('dark', 'surface-default'),
};

const GENERATED_ROLES: Role[] = Object.keys(roles.light).map((token) => ({
  token,
  group: roleGroup(token),
  usage: usageFor(token),
  light: roleValue('light', token),
  dark: roleValue('dark', token),
}));

export const ROLES: Role[] = [...GENERATED_ROLES, SURFACE_CURRENT];

export const rolesInGroup = (group: RoleGroup) =>
  ROLES.filter((role) => role.group === group);

const usedBy = (ref: string): PaletteColor['usedBy'] =>
  ROLES.flatMap((role) =>
    MODES.flatMap((mode) => [
      ...(role[mode].ref === ref ? [{ token: role.token, mode }] : []),
      ...(role[mode].gradientRefs?.includes(ref)
        ? [{ token: role.token, mode, gradient: true }]
        : []),
    ])
  );

const paletteColor = (token: string): PaletteColor => {
  const value = (palette as Record<string, ColorValue>)[token];
  const match = token.match(/^palette-(.+)-(\d+)$/);
  return {
    token,
    ...value,
    ...(match && { family: match[1], grade: Number(match[2]) }),
    usedBy: usedBy(token),
  };
};

export const PALETTE_COLORS: PaletteColor[] =
  Object.keys(palette).map(paletteColor);

/* A palette color's own color, for the dot beside a link to it. */
export const paletteColorValue = (token: string) =>
  (palette as Record<string, ColorValue>)[token].oklch;

/* The grid: one row per family, one column per grade. */
export const PALETTE_GRID = FAMILIES.map((family) => ({
  family,
  colors: GRADES.map((grade) => paletteColor(`palette-${family}-${grade}`)),
}));

/* White, black and the translucent steps: palette colors outside the grid. */
export const OTHER_PALETTE_COLORS = PALETTE_COLORS.filter(
  (p) => p.family === undefined
);

/*
 * The palette color most roles switch to in dark mode: the same family at 1200
 * minus the grade. The neutrals also trade places, since dark surfaces are
 * `neutral-dark` under `neutral-light` text.
 */
const NEUTRAL_PAIR: Record<string, string> = {
  'neutral-light': 'neutral-dark',
  'neutral-dark': 'neutral-light',
};

export const darkModePair = (family: string, grade: number) =>
  `palette-${NEUTRAL_PAIR[family] ?? family}-${1200 - grade}`;

/* A role's color in one mode, for drawing specimens in that mode whatever
   mode the site is in. */
export const roleColor = (mode: Mode, token: string) =>
  (roles[mode] as Record<string, ColorValue>)[token].srgb;

/* The page background each mode's swatches sit on, so translucent roles show
   as they would on the page. */
export const BACKDROPS: Record<Mode, string> = {
  light: roleColor('light', 'surface-default'),
  dark: roleColor('dark', 'surface-default'),
};

/* The ways to reach a token in code. */
export const themePath = (token: string) => `theme.colors['${token}']`;
export const cssVariable = (token: string) => `var(--color-${token})`;
export const gradientVariable = (token: string) => `var(--gradient-${token})`;

/*
 * The CSS that paints a brand gradient on any element, as `gradientLayer.ts`
 * in gamut does for `Card` and `Alert`. The gradient is sized to a container,
 * and an element can't be its own, so it goes on a layer behind the content.
 */
export const gradientCss = (token: string) => `.${token} {
  position: relative;
  isolation: isolate;
  container-type: inline-size;
  background-color: ${cssVariable(token)};
}

.${token}::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  border-radius: inherit;
  background-image: ${gradientVariable(token)};
}
`;

/*
 * Every role's dark value as CSS declarations, for drawing with Gamut's roles
 * when the site is dark. The site switches modes with `data-theme`, so
 * Gamut's own dark values never apply here.
 */
export const DARK_ROLE_CSS = GENERATED_ROLES.map(
  ({ token, dark }) => `--color-${token}: var(--color-${dark.ref});`
).join(' ');

/* The same for the brand gradients. */
export const DARK_GRADIENT_CSS = Object.entries(gradients.dark)
  .map(([token, value]) => `--gradient-${token}: ${value};`)
  .join(' ');

/*
 * Contrast. Each role's floor and the surfaces it's held against mirror
 * `floor` and `against` in `packages/gamut-system/src/roles.ts`, which the
 * generator's checks use. `colorTokens.test.ts` fails if they differ.
 */
const AA_TEXT = 4.5;
const AA_NON_TEXT = 3;

const ELEVATION = ['surface-sunken', 'surface-default', 'surface-raised'];
const ALL_SURFACES = [
  ...ELEVATION,
  'surface-success',
  'surface-warning',
  'surface-error',
];

interface ContrastRule {
  floor: number;
  against: string[];
}

export const contrastRule = (token: string): ContrastRule | undefined => {
  if (token === 'text-default' || token === 'text-subtle')
    return { floor: AA_TEXT, against: ALL_SURFACES };
  if (token === 'text-inverse')
    return {
      floor: AA_TEXT,
      against: ['action-primary', 'action-neutral', 'action-danger'],
    };
  const status = token.match(/^text-(success|warning|error)$/);
  if (status)
    return { floor: AA_TEXT, against: [...ELEVATION, `surface-${status[1]}`] };
  if (token === 'border-strong' || token === 'border-default')
    return { floor: AA_NON_TEXT, against: ALL_SURFACES };
  if (token.startsWith('action-') && token !== 'action-disabled')
    return { floor: AA_NON_TEXT, against: ELEVATION };
  if (token.startsWith('viz-'))
    return { floor: AA_NON_TEXT, against: ['surface-default'] };
  return undefined;
};

type Rgb = [number, number, number];

/* `#rrggbb` as gamma-encoded sRGB channels from 0 to 1. */
const rgbOf = (hex: string): Rgb =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as Rgb;

/* `oklch(L C H)` as gamma-encoded sRGB channels, clamped to the gamut. */
const oklchToRgb = (l: number, c: number, h: number): Rgb => {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear = [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
  return linear.map((v) => {
    const x = Math.min(1, Math.max(0, v));
    return x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;
  }) as Rgb;
};

/* WCAG 2 relative luminance. */
const luminance = (rgb: Rgb) => {
  const [r, g, b] = rgb.map((c) =>
    c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const ratioOf = (a: Rgb, b: Rgb) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const isOpaque = (srgb: string) => /^#[0-9a-f]{6}$/i.test(srgb);

/* The WCAG 2 contrast ratio between two opaque colors. */
export const contrastRatio = (a: string, b: string) =>
  ratioOf(rgbOf(a), rgbOf(b));

/*
 * Text over a brand gradient, sampled as `gradientContrast.ts` in
 * gamut-system samples it: a 25 × 9 grid over boxes 320, 640 and 980 pixels
 * wide and 96 tall, with the circles painted over the flat color in sRGB, the
 * last circle first. The circles, stops and colors are read from the
 * gradient's CSS, so they're the ones the page draws.
 */
interface GradientLayer {
  radius: number;
  at: [string, string];
  rgb: Rgb;
  stops: [number, number][];
}

const gradientLayers = (css: string): GradientLayer[] =>
  [
    ...css.matchAll(
      /radial-gradient\(circle calc\(([\d.]+) \* 100cqw\) at (\S+) (\S+), (.*?)\)(?=, radial-gradient|$)/g
    ),
  ].map(([, radius, x, y, stopList]) => {
    const stops = [
      ...stopList.matchAll(
        /oklch\(([\d.]+) ([\d.]+) ([\d.]+) \/ ([\d.]+)\) ([\d.]+)%/g
      ),
    ];
    const [, l, c, h] = stops[0];
    return {
      radius: Number(radius),
      at: [x, y],
      rgb: oklchToRgb(Number(l), Number(c), Number(h)),
      stops: stops.map(([, , , , a, p]) => [Number(p), Number(a)]),
    };
  });

/* Linear between stops; past the last one the layer is clear. */
const alphaAt = (stops: [number, number][], percent: number) => {
  for (let i = 1; i < stops.length; i += 1) {
    const [p1, a1] = stops[i - 1];
    const [p2, a2] = stops[i];
    if (percent <= p2) return a1 + ((percent - p1) / (p2 - p1)) * (a2 - a1);
  }
  return 0;
};

const toPx = (value: string, size: number) =>
  value.endsWith('%') ? (parseFloat(value) / 100) * size : parseFloat(value);

const worstOnGradient = (base: string, css: string, ink: string) => {
  const layers = gradientLayers(css).reverse();
  const inkRgb = rgbOf(ink);
  const height = 96;
  let worst = Infinity;
  for (const width of [320, 640, 980]) {
    for (let row = 0; row <= 8; row += 1) {
      for (let col = 0; col <= 24; col += 1) {
        const x = (col / 24) * width;
        const y = (row / 8) * height;
        let out = rgbOf(base);
        for (const { radius, at, rgb, stops } of layers) {
          const distance = Math.hypot(
            x - toPx(at[0], width),
            y - toPx(at[1], height)
          );
          const a = alphaAt(stops, (distance / (radius * width)) * 100);
          if (a > 0) out = out.map((c, i) => a * rgb[i] + (1 - a) * c) as Rgb;
        }
        worst = Math.min(worst, ratioOf(out, inkRgb));
      }
    }
  }
  return worst;
};

export interface ContrastPair {
  /* What names the row: the token the color is paired with, or a plain label
     when every row has the same one. */
  token?: string;
  label?: string;
  /* The pair as its sample draws it: the foreground color, and the CSS
     background behind it. */
  ink: string;
  ground: string;
  ratio: number;
  passes?: boolean;
}

export interface ContrastReport {
  label: string;
  /* Unset when the color has no minimum. */
  floor?: number;
  /* What a sample draws in the foreground color. */
  sample: 'text' | 'border' | 'fill';
  pairs: ContrastPair[];
  note?: string;
}

const BRAND_SURFACES = ['surface-brand', 'surface-brand-subtle'];

const MEASURED_BORDERS = ['border-default', 'border-strong'];

/* The actions a surface is measured under, at rest. */
const MEASURED_ACTIONS = ['action-primary', 'action-danger', 'action-neutral'];

/* Roles also measured on the brand gradients. The generator holds them to the
   flat surfaces only. */
const onGradients = ({ group, token }: Role) =>
  group === 'action' ||
  ['text-default', 'text-subtle', ...MEASURED_BORDERS].includes(token);

/* A surface as CSS: its gradient over its flat color, or the flat color. */
const groundOf = (mode: Mode, surface: string) => {
  const gradient = (gradients[mode] as Record<string, string>)[surface];
  const base = roleColor(mode, surface);
  return gradient ? `${gradient}, ${base}` : base;
};

/* A role on a surface, in one mode: on the flat color, or at the gradient's
   lowest point for a brand surface. */
const contrastOnSurface = (mode: Mode, token: string, surface: string) => {
  const ink = roleColor(mode, token);
  const base = roleColor(mode, surface);
  const gradient = (gradients[mode] as Record<string, string>)[surface];
  return gradient
    ? worstOnGradient(base, gradient, ink)
    : contrastRatio(ink, base);
};

/* The text roles shown on a surface: the two neutral ones, plus the status
   text that goes with a status surface. */
const textsFor = (surface: string) => {
  const status = surface.match(/^surface-(success|warning|error)$/);
  return [
    'text-default',
    'text-subtle',
    ...(status ? [`text-${status[1]}`] : []),
  ];
};

/* Links are text drawn in `action-primary`, so they need the text minimum on
   top of the role's own. */
const linkNote = (token: string, pairs: ContrastPair[]) => {
  if (token !== 'action-primary') return undefined;
  const passes = pairs.every(({ ratio }) => ratio >= AA_TEXT);
  return `As link text it needs ${AA_TEXT}:1, which it ${
    passes
      ? 'meets on every surface here'
      : "doesn't meet on every surface here"
  }.`;
};

/*
 * A role's contrast in one mode. Foregrounds are measured against the
 * surfaces they're held to, and those in `onGradients` on the brand gradients
 * too. Surfaces and action fills are measured under the text that goes on
 * them, and surfaces under borders, and under actions unless they're a status
 * surface, which actions aren't held to. Translucent roles, and roles with no
 * minimum, have no report, and neither does surface-current, whose color
 * changes with its parent.
 */
export const roleContrast = (role: Role, mode: Mode): ContrastReport[] => {
  const value = role[mode];
  if (!isOpaque(value.srgb) || role.token === 'surface-current') return [];

  const under = (
    label: string,
    tokens: string[],
    sample: ContrastReport['sample'] = 'text'
  ): ContrastReport => {
    const floor = sample === 'text' ? AA_TEXT : AA_NON_TEXT;
    return {
      label,
      floor,
      sample,
      pairs: tokens.map((token) => {
        const ratio = contrastOnSurface(mode, token, role.token);
        return {
          token,
          ink: roleColor(mode, token),
          ground: groundOf(mode, role.token),
          ratio,
          passes: ratio >= floor,
        };
      }),
    };
  };

  if (role.group === 'surface') {
    return [
      under('Text contrast', textsFor(role.token)),
      under('Border contrast', MEASURED_BORDERS, 'border'),
      ...([...ELEVATION, ...BRAND_SURFACES].includes(role.token)
        ? [under('Action contrast', MEASURED_ACTIONS, 'fill')]
        : []),
    ];
  }

  const rule = contrastRule(role.token);
  if (!rule) return [];

  const grounds = onGradients(role)
    ? [...rule.against, ...BRAND_SURFACES]
    : rule.against;
  const pairs = grounds.map((token) => {
    const ratio = contrastOnSurface(mode, role.token, token);
    return {
      token,
      ink: value.srgb,
      ground: groundOf(mode, token),
      ratio,
      passes: ratio >= rule.floor,
    };
  });
  const on: ContrastReport = {
    label:
      role.token === 'text-inverse'
        ? 'Contrast on fills'
        : 'Contrast on surfaces',
    floor: rule.floor,
    sample:
      role.group === 'text' || role.group === 'border' ? role.group : 'fill',
    pairs,
    note: linkNote(role.token, pairs),
  };
  return role.group === 'action'
    ? [under('Label contrast', ['text-inverse']), on]
    : [on];
};

/*
 * A palette color's contrast on the page background in each mode. One fixed
 * surface keeps the ratios comparable from grade to grade. It has no minimum
 * of its own: that comes from the role that points to it, which is measured
 * on every surface it's held to.
 */
export const paletteContrast = (color: PaletteColor): ContrastReport[] => {
  if (!isOpaque(color.srgb)) return [];
  return [
    {
      label: 'Contrast on surface-default',
      sample: 'fill',
      pairs: MODES.map((mode) => ({
        label: `${MODE_LABELS[mode]} mode`,
        ink: color.srgb,
        ground: groundOf(mode, 'surface-default'),
        ratio: contrastRatio(color.srgb, roleColor(mode, 'surface-default')),
      })),
    },
  ];
};
