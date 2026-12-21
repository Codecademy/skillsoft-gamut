/*
  Hand-written decisions for old palette names, which have no role of their
  own. aliases.ts is generated from design's map, so the choices that map
  doesn't make live here.

  The codemod replaces a palette name only when it knows what the color is
  for: a background, a text color, or a border. A prop says so by its name.
  A theme lookup or a CSS variable says so by the CSS property or style key
  it is the value of (`background-color: ${theme.colors['navy-100']}`,
  `{ color: 'var(--color-red)' }`). When nothing says, or the color sits
  inside a function like a gradient or `rgba()`, it stays a warning.

  - red: an error. A fill is the error tint (the Alert's surface); text and
    borders take the error ink, which is how design's map pairs feedback-error.
    A destructive button should be `action-danger` instead, so a red fill on
    a button needs a look.
  - green: the same for success.
  - white: the surface on a light page (fill), the light ink on a dark one
    (text), and a hairline (border). White is a translucent tint in the old
    palette, so its brightness depends on what sits behind it; these three
    are what it means in practice.
  - beige: old core's page color (`background-primary`), which design's map
    renames to `surface-default`. As text it's the light ink of a dark area,
    like white. Only bare `beige` and beige-100, which is the same color;
    platform's lighter beige-0 has no rule.
  - navy: picked by brightness. Each step is composited over the light page
    and matched to the nearest role in its family. Dark navy fills (700 to
    900, and bare navy) become the closest neutral-dark step: 700 to palette-neutral-dark-900, 800 and bare navy to -1000, 900 to -1100. The translucent mid steps (400 to 600) have no rule
    yet, so they stay warnings for design to decide.
*/

export type UseKind = 'fill' | 'text' | 'border';

/* Props, style keys and CSS properties, in camel or kebab case. */
const PROP_KINDS: [RegExp, UseKind][] = [
  [/^(bg|background|background-?color)$/i, 'fill'],
  [/^(color|textColor)$/, 'text'],
  [/^border(?!.*(radius|width|style|collapse|spacing|image))/i, 'border'],
];

/*
  What a palette site is used as, from the `where` the visitor records: the
  name in backticks at its end (`the \`bg\` prop`, `a theme.colors lookup
  for \`background-color\``, `the \`background.warning\` theme color`). A
  dotted theme path is judged by its first key, the group it sits in.
*/
export const kindOfUse = (where: string): UseKind | null => {
  const match = /`([^`]+)`(?: (?:prop|value|theme color))?$/.exec(where);
  if (!match) return null;
  const [group] = match[1].split('.');
  return PROP_KINDS.find(([re]) => re.test(group))?.[1] ?? null;
};

/*
  The CSS property a value is being written for, when `text` ends partway
  into that value: `border: 1px solid ` gives `border`. A value that has
  opened a function (`linear-gradient(`, `rgba(`) gives nothing, since the
  color is then one stop of something else. An open `var(` is allowed, so
  `color: var(` gives `color`. Comments are skipped, so one an earlier run
  left in the value (`color: /* color-roles: … *\/ var(`) doesn't count.
*/
export const cssPropertyBefore = (text: string): string | undefined => {
  const match = /(?<![\w$@-])([A-Za-z][\w-]*)\s*:([^;{}:]*)$/.exec(
    text.replace(/\/\*[\s\S]*?\*\//g, '')
  );
  if (!match) return undefined;
  const value = match[2].replace(/var\(\s*$/, '');
  if (/[()]/.test(value)) return undefined;
  return match[1].toLowerCase();
};

const ERROR: Record<UseKind, string> = {
  fill: 'surface-error',
  text: 'text-error',
  border: 'text-error',
};

const SUCCESS: Record<UseKind, string> = {
  fill: 'surface-success',
  text: 'text-success',
  border: 'text-success',
};

const WHITE: Record<UseKind, string> = {
  fill: 'surface-raised',
  text: 'text-inverse',
  border: 'border-subtle',
};

const BEIGE: Partial<Record<UseKind, string>> = {
  fill: 'surface-default',
  text: 'text-inverse',
};

/*
  The warning family. yellow-0 is the warning tint and bare yellow or
  yellow-900 is the warning ink, as the old core theme uses them. yellow-400
  and yellow-500 are the accent, so they stay warnings for a person.
*/
const YELLOW_FILL_WARNING = 'surface-warning';
const YELLOW_TEXT_WARNING = 'text-warning';

/*
  hyper is the old primary: primary fills, links and focus. hyper and
  hyper-400 and hyper-500 map, since hyper-400 is the same primary one step
  lighter. The other steps are hover and pressed tints.
*/
const HYPER: Record<UseKind, string> = {
  fill: 'action-primary',
  text: 'action-primary',
  border: 'action-primary',
};

/*
  blue-500 is admin's light-mode primary. Its text is interactive (links,
  focus), so it takes action-primary. Its fills and borders mix interactive
  uses (selection buttons) with decoration (the Skillsoft family block), and
  the codemod can't tell them apart, so they stay warnings. Bare `blue` is
  the same color.
*/
const BLUE_TEXT = 'action-primary';

/*
  The greys are neutral (no hue), and a brightness match would make the
  mid greys text-inverse, which is light ink on a light page. So they follow
  what the use is: fills by lightness, every grey text as text-subtle, and
  borders by weight. Gray-100 to 300 text stays a warning, since it would be
  close to invisible on a light page.
*/
const GRAY_FILL: Record<string, string> = {
  '100': 'surface-default',
  '200': 'surface-sunken',
  '300': 'surface-sunken',
};
const GRAY_TEXT: Record<string, string> = {
  '600': 'text-subtle',
  '800': 'text-subtle',
  '900': 'text-subtle',
};
const GRAY_BORDER: Record<string, string> = {
  '300': 'border-subtle',
  '600': 'border-default',
  '800': 'border-default',
  '900': 'border-default',
};

/* The closest neutral-dark step to each dark navy step, by distance. Palette colors, not roles. */
const NAVY_NEUTRAL: Record<string, string> = {
  '700': 'palette-neutral-dark-900',
  '800': 'palette-neutral-dark-1000',
  '900': 'palette-neutral-dark-1100',
};

const NAVY: Record<UseKind, Record<string, string>> = {
  fill: {
    '100': 'surface-default',
    '200': 'surface-sunken',
    '300': 'surface-sunken',
    '700': NAVY_NEUTRAL['700'],
    '800': NAVY_NEUTRAL['800'],
    '900': NAVY_NEUTRAL['900'],
  },
  text: {
    '400': 'text-subtle',
    '500': 'text-subtle',
    '600': 'text-subtle',
    '700': 'text-subtle',
    '800': 'text-default',
  },
  border: {
    '100': 'border-subtle',
    '200': 'border-subtle',
    '300': 'border-subtle',
    '400': 'border-default',
    '500': 'border-default',
    '600': 'border-default',
    '700': 'border-strong',
    '800': 'border-strong',
  },
};

/*
  The role a palette name takes in this use, or null to leave it for a
  person. A bare `navy` is navy-800, and a bare `white` is the full white.
*/
export const paletteDefault = (name: string, where: string): string | null => {
  const kind = kindOfUse(where);
  if (!kind) return null;
  const family = name.replace(/-\d+$/, '');
  const shade = /-(\d+)$/.exec(name)?.[1];
  switch (family) {
    case 'red':
      return ERROR[kind];
    case 'green':
      return SUCCESS[kind];
    case 'white':
      return WHITE[kind];
    case 'beige':
      return shade === undefined || shade === '100'
        ? BEIGE[kind] ?? null
        : null;
    case 'gray': {
      const table = { fill: GRAY_FILL, text: GRAY_TEXT, border: GRAY_BORDER }[
        kind
      ];
      return table[shade ?? ''] ?? null;
    }
    case 'blue':
      return (shade === undefined || shade === '500') && kind === 'text'
        ? BLUE_TEXT
        : null;
    case 'yellow':
      if (kind === 'fill' && shade === '0') return YELLOW_FILL_WARNING;
      if (kind === 'text' && (shade === undefined || shade === '900'))
        return YELLOW_TEXT_WARNING;
      return null;
    case 'hyper':
      return shade === undefined || shade === '400' || shade === '500'
        ? HYPER[kind]
        : null;
    case 'navy':
      return NAVY[kind][shade ?? '800'] ?? null;
    default:
      return null;
  }
};

/* Every role a default can name. manifest.test.ts checks these exist. */
export const DEFAULT_ROLES = [
  ...Object.values(ERROR),
  ...Object.values(SUCCESS),
  ...Object.values(WHITE),
  ...Object.values(BEIGE),
  YELLOW_FILL_WARNING,
  YELLOW_TEXT_WARNING,
  ...Object.values(NAVY).flatMap((steps) => Object.values(steps)),
].filter((name) => !name.startsWith('palette-'));
