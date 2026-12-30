/*
 * What the Motion tabs list, and what their examples run on: the durations, the
 * easings, the other exports, and the patterns that pair them.
 *
 * TODO (GMT-1896): the names and values are typed in, because the package
 * doesn't have them until the motion proposal is built. Once it is, replace
 * `DURATIONS` with `timingValues`, `EASINGS` with `easingValues`, and
 * `HOVER_INTENT_DELAY`, `MOTION_SAFE`, and `MOTION_REDUCE` with the exports they
 * name, all from `@skillsoft/gamut-styles`. Then delete `MOTION_VARIABLES_CSS`
 * and `MotionVariables.astro`, because the package sets those variables itself.
 * The uses and the patterns are guidance that isn't in the package, so they
 * stay here.
 */

/* Milliseconds, from shortest to longest. */
export const DURATIONS = {
  faster: 100,
  fast: 150,
  medium: 200,
  slow: 300,
  slower: 400,
} as const;

export type Duration = keyof typeof DURATIONS;

/* Each curve's two control points, x and y for each. */
export const EASINGS = {
  standard: [0.4, 0, 0.2, 1],
  enter: [0, 0, 0.2, 1],
  exit: [0.4, 0, 1, 1],
  linear: [0, 0, 1, 1],
} as const;

export type Easing = keyof typeof EASINGS;

/* Milliseconds. */
export const HOVER_INTENT_DELAY = 300;

export const MOTION_SAFE = '@media (prefers-reduced-motion: no-preference)';
export const MOTION_REDUCE = '@media (prefers-reduced-motion: reduce)';

/* Backticks set code. */
export const DURATION_USES: Record<Duration, string> = {
  faster:
    'Hover, press, and focus color. Leaving, for things that arrive at `fast`.',
  fast: 'Small things that appear or change. Leaving, for things that arrive at `medium`.',
  medium:
    'Most things: expand, toggle, modal, alert, toast. Leaving, for things that arrive at `slow`.',
  slow: 'Large surfaces that travel.',
  slower: 'Data that draws itself once.',
};

export const EASING_USES: Record<Easing, string> = {
  standard: 'Changing in place',
  enter: 'Arriving',
  exit: 'Leaving',
  linear: 'Loops, such as a spinner',
};

export const formatDuration = (duration: Duration) =>
  `${DURATIONS[duration]}ms`;

export const easingCss = (easing: Easing) =>
  easing === 'linear'
    ? 'linear'
    : `cubic-bezier(${EASINGS[easing].join(', ')})`;

export const durationTokens = (Object.keys(DURATIONS) as Duration[]).map(
  (token) => ({
    token,
    value: formatDuration(token),
    use: DURATION_USES[token],
  })
);

export const easingTokens = (Object.keys(EASINGS) as Easing[]).map((token) => ({
  token,
  value: easingCss(token),
  use: EASING_USES[token],
}));

/* The CSS variables the package will set, so the examples can use them now. */
export const MOTION_VARIABLES_CSS = `:root { ${[
  ...durationTokens.map((t) => `--motion-duration-${t.token}: ${t.value};`),
  ...easingTokens.map((t) => `--motion-easing-${t.token}: ${t.value};`),
].join(' ')} }`;

interface Timing {
  duration: Duration;
  easing: Easing;
}

export interface PatternRow {
  /* The row's anchor on Motion > Usage. */
  id: string;
  name: string;
  use: string;
  in: Timing;
  /* `same` leaves as it arrived, and `none` never leaves. */
  out: Timing | 'same' | 'none';
}

const timing = (duration: Duration, easing: Easing): Timing => ({
  duration,
  easing,
});

/* The six patterns. `In place` has a row for each kind of change. */
export const PATTERNS: PatternRow[] = [
  {
    id: 'in-place-color',
    name: 'In place: color',
    use: 'Hover, press, and focus color',
    in: timing('faster', 'standard'),
    out: 'same',
  },
  {
    id: 'in-place-small-change',
    name: 'In place: small change',
    use: 'A small part that appears or changes',
    in: timing('fast', 'standard'),
    out: 'same',
  },
  {
    id: 'in-place-turn-or-toggle',
    name: 'In place: turn or toggle',
    use: 'A chevron that turns, a switch that flips',
    in: timing('medium', 'standard'),
    out: 'same',
  },
  {
    id: 'anchored-to-a-trigger',
    name: 'Anchored to a trigger',
    use: 'Menus, popovers, tooltips: fade only',
    in: timing('fast', 'enter'),
    out: timing('faster', 'exit'),
  },
  {
    id: 'over-the-page',
    name: 'Over the page',
    use: 'Modals, dialogs, toasts, floating alerts: fade and rise 8px',
    in: timing('medium', 'enter'),
    out: timing('fast', 'exit'),
  },
  {
    id: 'in-the-page-flow',
    name: 'In the page flow',
    use: 'Regions that expand and collapse',
    in: timing('medium', 'enter'),
    out: timing('fast', 'exit'),
  },
  {
    id: 'edge-panel',
    name: 'Edge panel',
    use: 'Large panels that travel in from the side',
    in: timing('slow', 'enter'),
    out: timing('medium', 'exit'),
  },
  {
    id: 'one-time-reveal',
    name: 'One-time reveal',
    use: 'Data drawn once',
    in: timing('slower', 'standard'),
    out: 'none',
  },
];

/* How far along a curve is when a fraction of its time has passed, from 0 to 1.
   The curve gives time and progress for a third value, so this searches for the
   one with the right time. */
export const easingProgress = (easing: Easing, time: number) => {
  const [x1, y1, x2, y2] = EASINGS[easing];
  const at = (a: number, b: number, t: number) =>
    3 * a * t * (1 - t) ** 2 + 3 * b * t ** 2 * (1 - t) + t ** 3;
  let low = 0;
  let high = 1;
  for (let i = 0; i < 30; i += 1) {
    const middle = (low + high) / 2;
    if (at(x1, x2, middle) < time) low = middle;
    else high = middle;
  }
  return at(y1, y2, (low + high) / 2);
};
