import type { Grade } from './ramp';
import type { Slot } from './themeInput';

/*
 * The role layer, as data: each role's palette color in both modes, the
 * contrast floor it's held to, and what it's held against. Roles name slots
 * (primary, accent, danger), never hues, so one mapping fits every theme.
 */

export type Mode = 'light' | 'dark';
export const MODES: readonly Mode[] = ['light', 'dark'];

export type Boundary = 'white' | 'black';

export type Ref = { slot: Slot; grade: Grade } | Boundary;

export interface RoleValue {
  ref: Ref;
  /* Set for the translucent roles: state veils and shadows. */
  alpha?: number;
}

export interface GradientCircle {
  ref: Ref;
  /* Radius as a multiple of the element's width. */
  radius: number;
  /* CSS background-position for the circle's centre. */
  at: string;
}

export interface Gradient {
  circles: GradientCircle[];
}

export type RoleGroup =
  | 'surface'
  | 'text'
  | 'border'
  | 'action'
  | 'state'
  | 'viz'
  | 'shadow';

export interface Role {
  token: string;
  group: RoleGroup;
  light: RoleValue;
  dark: RoleValue;
  usage: string;
  /* Minimum WCAG contrast against every role in `against`. */
  floor?: number;
  against?: string[];
  gradient?: Record<Mode, Gradient>;
}

const at = (slot: Slot, grade: Grade): RoleValue => ({
  ref: { slot, grade },
});
const boundary = (ref: Boundary): RoleValue => ({ ref });
const veil = (slot: Slot, grade: Grade, alpha: number): RoleValue => ({
  ref: { slot, grade },
  alpha,
});

/*
 * Veil strengths. The binding constraint is `border-default` against the
 * veiled fill it encloses, at 3:1.
 */
export const STATE_ALPHA = {
  'state-hover': 0.06,
  'state-pressed': 0.09,
  'state-selected': 0.08,
} as const;

/*
 * Shadow strengths per mode (still draft in design's spec). Light ambient
 * matches Percipio's shipped resting shadow; key
 * sits a step above it. Dark is twice light, as a dark surface has less light
 * to remove. The scrim is mode-independent.
 */
export const SHADOW_ALPHA = {
  'shadow-key': { light: 0.16, dark: 0.32 },
  'shadow-ambient': { light: 0.12, dark: 0.24 },
  'shadow-scrim': { light: 0.6, dark: 0.6 },
} as const;

/* The six-stop falloff every gradient circle uses: [position %, alpha]. */
export const FALLOFF: [number, number][] = [
  [0, 0.45],
  [16, 0.43],
  [36, 0.24],
  [56, 0.11],
  [76, 0.04],
  [100, 0],
];

const ELEVATION = ['surface-sunken', 'surface-default', 'surface-raised'];
const ALL_SURFACES = [
  ...ELEVATION,
  'surface-success',
  'surface-warning',
  'surface-error',
];

const AA_TEXT = 4.5;
const AA_NON_TEXT = 3;

export const ROLES: Role[] = [
  /* surfaces */
  {
    token: 'surface-sunken',
    group: 'surface',
    light: at('neutral-light', 200),
    dark: boundary('black'),
    usage:
      'Areas recessed into the page, such as wells, insets, code blocks, and disabled fields.',
  },
  {
    token: 'surface-default',
    group: 'surface',
    light: at('neutral-light', 100),
    dark: at('neutral-dark', 1100),
    usage: 'The page background, under every other surface.',
  },
  {
    token: 'surface-raised',
    group: 'surface',
    light: boundary('white'),
    dark: at('neutral-dark', 1000),
    usage:
      'Cards, menus, dialogs, fields, and flat bordered sections. The color alone is too faint to look raised, so pair it with a border, and add a shadow if it floats over the page.',
  },
  {
    token: 'surface-success',
    group: 'surface',
    light: at('success', 200),
    dark: at('success', 1000),
    usage:
      'The background of a success message, such as an alert or an inline confirmation.',
  },
  {
    token: 'surface-warning',
    group: 'surface',
    light: at('warning', 200),
    dark: at('warning', 1000),
    usage:
      'The background of a warning message, such as an alert or an inline caution.',
  },
  {
    token: 'surface-error',
    group: 'surface',
    light: at('danger', 200),
    dark: at('danger', 1000),
    usage:
      'The background of an error message, such as an alert or inline validation.',
  },
  {
    token: 'surface-brand',
    group: 'surface',
    light: at('neutral-light', 100),
    dark: at('neutral-dark', 1100),
    usage: 'The two-color brand gradient. This color is its flat fallback.',
    gradient: {
      light: {
        circles: [
          { ref: { slot: 'accent', grade: 300 }, radius: 0.85, at: '100% -5%' },
          { ref: { slot: 'primary', grade: 300 }, radius: 1.21, at: '5% 100%' },
        ],
      },
      dark: {
        circles: [
          { ref: { slot: 'accent', grade: 900 }, radius: 0.85, at: '100% -5%' },
          { ref: { slot: 'primary', grade: 900 }, radius: 1.21, at: '5% 100%' },
        ],
      },
    },
  },
  {
    token: 'surface-brand-subtle',
    group: 'surface',
    light: at('neutral-light', 100),
    dark: at('neutral-dark', 1100),
    usage:
      'The one-color brand gradient, for backgrounds behind body text. This color is its flat fallback.',
    gradient: {
      light: {
        circles: [
          {
            ref: { slot: 'primary', grade: 300 },
            radius: 0.78,
            at: '50% -10%',
          },
        ],
      },
      dark: {
        circles: [
          {
            ref: { slot: 'primary', grade: 900 },
            radius: 0.78,
            at: '50% -10%',
          },
        ],
      },
    },
  },

  /* text */
  {
    token: 'text-default',
    group: 'text',
    light: at('neutral-dark', 1000),
    dark: at('neutral-light', 200),
    usage: 'Body text and headings.',
    floor: AA_TEXT,
    against: ALL_SURFACES,
  },
  {
    token: 'text-subtle',
    group: 'text',
    light: at('neutral-dark', 800),
    dark: at('neutral-light', 400),
    usage:
      'Secondary text, such as descriptions, metadata, placeholders, and helper text.',
    floor: AA_TEXT,
    against: ALL_SURFACES,
  },
  {
    token: 'text-inverse',
    group: 'text',
    light: at('neutral-light', 200),
    dark: at('neutral-dark', 1000),
    usage:
      'Labels on a control filled with action-primary, action-neutral, or action-danger.',
    floor: AA_TEXT,
    against: ['action-primary', 'action-neutral', 'action-danger'],
  },
  {
    token: 'text-success',
    group: 'text',
    light: at('success', 900),
    dark: at('success', 300),
    usage: 'Success text and icons.',
    floor: AA_TEXT,
    against: [...ELEVATION, 'surface-success'],
  },
  {
    token: 'text-warning',
    group: 'text',
    light: at('warning', 900),
    dark: at('warning', 300),
    usage: 'Warning text and icons. Always pair warning text with an icon.',
    floor: AA_TEXT,
    against: [...ELEVATION, 'surface-warning'],
  },
  {
    token: 'text-error',
    group: 'text',
    light: at('danger', 900),
    dark: at('danger', 300),
    usage: 'Error text and icons.',
    floor: AA_TEXT,
    against: [...ELEVATION, 'surface-error'],
  },

  /* borders */
  {
    token: 'border-strong',
    group: 'border',
    light: at('neutral-dark', 1100),
    dark: at('neutral-light', 100),
    usage: 'Emphasized borders, such as a hovered field or a selected item.',
    floor: AA_NON_TEXT,
    against: ALL_SURFACES,
  },
  {
    token: 'border-default',
    group: 'border',
    light: at('neutral-dark', 600),
    dark: at('neutral-light', 600),
    usage:
      'Borders that carry meaning, such as control outlines and field borders.',
    floor: AA_NON_TEXT,
    against: ALL_SURFACES,
  },
  {
    token: 'border-subtle',
    group: 'border',
    light: at('neutral-dark', 300),
    dark: at('neutral-light', 900),
    usage:
      'Decorative lines, such as table rules, dividers, and card edges. No contrast minimum.',
  },

  /* actions */
  ...(['primary', 'danger'] as const).flatMap((slot): Role[] => {
    const token = slot === 'primary' ? 'action-primary' : 'action-danger';
    return [
      {
        token,
        group: 'action',
        light: at(slot, 800),
        dark: at(slot, 400),
        usage:
          slot === 'primary'
            ? 'Fills, strokes, links, and focus rings for primary actions.'
            : 'Destructive actions, such as delete, remove, and revoke.',
        floor: AA_NON_TEXT,
        against: ELEVATION,
      },
      {
        token: `${token}-hover`,
        group: 'action',
        light: at(slot, 900),
        dark: at(slot, 300),
        usage: `The hover state of ${token}.`,
        floor: AA_NON_TEXT,
        against: ELEVATION,
      },
      {
        token: `${token}-pressed`,
        group: 'action',
        light: at(slot, 1000),
        dark: at(slot, 200),
        usage: `The pressed state of ${token}.`,
        floor: AA_NON_TEXT,
        against: ELEVATION,
      },
    ];
  }),
  {
    token: 'action-neutral',
    group: 'action',
    light: at('neutral-dark', 1000),
    dark: at('neutral-light', 200),
    usage: 'Neutral actions, such as Button variant="secondary".',
    floor: AA_NON_TEXT,
    against: ELEVATION,
  },
  {
    token: 'action-neutral-hover',
    group: 'action',
    light: at('neutral-dark', 1100),
    dark: at('neutral-light', 100),
    usage: 'The hover state of action-neutral.',
    floor: AA_NON_TEXT,
    against: ELEVATION,
  },
  {
    token: 'action-neutral-pressed',
    group: 'action',
    light: boundary('black'),
    dark: boundary('white'),
    usage: 'The pressed state of action-neutral.',
    floor: AA_NON_TEXT,
    against: ELEVATION,
  },
  {
    token: 'action-disabled',
    group: 'action',
    light: at('neutral-light', 400),
    dark: at('neutral-dark', 800),
    usage:
      'The fill of a disabled button, and the label and outline of a disabled field. No contrast minimum.',
  },

  /* state veils: one hue, three strengths */
  ...(Object.keys(STATE_ALPHA) as (keyof typeof STATE_ALPHA)[]).map(
    (token): Role => ({
      token,
      group: 'state',
      light: veil('primary', 600, STATE_ALPHA[token]),
      dark: veil('primary', 600, STATE_ALPHA[token]),
      usage: {
        'state-hover': 'Hovered rows, tabs, chips, and menu items.',
        'state-pressed': 'Pressed rows, tabs, chips, and menu items.',
        'state-selected':
          'Selected items, such as the current page in pagination or a chosen option in a menu.',
      }[token],
    })
  ),

  /*
   * Categorical viz. The slot order was solved for Skillsoft's hues and is
   * fixed: there's no categorical solver here yet, so another theme gets these
   * slots and grades unsolved.
   */
  ...(
    [
      [at('primary', 800), at('primary', 500)],
      [at('accent', 700), at('accent', 500)],
      [at('warning', 700), at('warning', 400)],
      [at('accent-alt', 600), at('accent-alt', 600)],
      [at('success', 600), at('success', 300)],
      [at('danger', 600), at('danger', 600)],
      [at('neutral-dark', 1000), at('neutral-dark', 500)],
      [at('neutral-light', 600), at('neutral-light', 600)],
    ] as [RoleValue, RoleValue][]
  ).map(
    ([light, dark], i): Role => ({
      token: `viz-${i + 1}`,
      group: 'viz',
      light,
      dark,
      usage: `Chart series ${i + 1} of 8, for series with no order.`,
      floor: AA_NON_TEXT,
      against: ['surface-default'],
    })
  ),
  ...(
    [
      [600, 600],
      [700, 500],
      [800, 400],
      [900, 300],
    ] as [Grade, Grade][]
  ).map(
    ([light, dark], i): Role => ({
      token: `viz-seq-${i + 1}`,
      group: 'viz',
      light: at('primary', light),
      dark: at('primary', dark),
      usage: `Step ${i + 1} of 4 for ordered chart values, from low to high.`,
      floor: AA_NON_TEXT,
      against: ['surface-default'],
    })
  ),

  /*
   * Shadows: depth colors, all alpha and contrast-exempt. Key and ambient are
   * the two box-shadow layers every elevation composes; depth comes from the
   * elevation's geometry, so the color is the same at every level. The scrim
   * is a fill for the element behind a modal, not a box-shadow color. Ambient
   * is transparent where a theme has no soft falloff.
   */
  {
    token: 'shadow-key',
    group: 'shadow',
    light: veil('neutral-dark', 1100, SHADOW_ALPHA['shadow-key'].light),
    dark: { ref: 'black', alpha: SHADOW_ALPHA['shadow-key'].dark },
    usage:
      'The tight, darker layer of an elevation shadow. The elevation supplies the offset and blur.',
  },
  {
    token: 'shadow-ambient',
    group: 'shadow',
    light: veil('neutral-dark', 1100, SHADOW_ALPHA['shadow-ambient'].light),
    dark: { ref: 'black', alpha: SHADOW_ALPHA['shadow-ambient'].dark },
    usage:
      'The wide, soft layer of an elevation shadow. Always pair it with shadow-key.',
  },
  {
    token: 'shadow-scrim',
    group: 'shadow',
    light: { ref: 'black', alpha: SHADOW_ALPHA['shadow-scrim'].light },
    dark: { ref: 'black', alpha: SHADOW_ALPHA['shadow-scrim'].dark },
    usage: "The layer behind a modal or dialog. It's the same in both modes.",
  },
];

/*
 * Every role's name, in ROLES order. Written out because some tokens are
 * built in ROLES (`viz-${i + 1}`, `${token}-hover`), so TypeScript can't
 * infer the union from it. A test keeps the two equal.
 */
export const ROLE_TOKENS = [
  'surface-sunken',
  'surface-default',
  'surface-raised',
  'surface-success',
  'surface-warning',
  'surface-error',
  'surface-brand',
  'surface-brand-subtle',
  'text-default',
  'text-subtle',
  'text-inverse',
  'text-success',
  'text-warning',
  'text-error',
  'border-strong',
  'border-default',
  'border-subtle',
  'action-primary',
  'action-primary-hover',
  'action-primary-pressed',
  'action-danger',
  'action-danger-hover',
  'action-danger-pressed',
  'action-neutral',
  'action-neutral-hover',
  'action-neutral-pressed',
  'action-disabled',
  'state-hover',
  'state-pressed',
  'state-selected',
  'viz-1',
  'viz-2',
  'viz-3',
  'viz-4',
  'viz-5',
  'viz-6',
  'viz-7',
  'viz-8',
  'viz-seq-1',
  'viz-seq-2',
  'viz-seq-3',
  'viz-seq-4',
  'shadow-key',
  'shadow-ambient',
  'shadow-scrim',
] as const;

export type RoleToken = (typeof ROLE_TOKENS)[number];

export const roleFor = (token: string): Role | undefined =>
  ROLES.find((r) => r.token === token);
