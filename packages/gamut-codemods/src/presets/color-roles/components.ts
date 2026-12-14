/*
  Component props whose values changed with the color system, from design's
  component map (@skillsoft/gamut-system src/migration.ts, COMPONENTS).
  Hand-written, like decisions.ts.

  `to` is applied, and `remove` deletes the whole prop. `comment` goes in
  front of the prop for a person (in its place, when the prop is deleted),
  and `note` adds its checklist item. Several of these used to force dark mode
  (a navy or hyper card, block Tabs, blue ProgressBar) and now follow the
  page, so they render light; nothing in the types says so.
*/

export interface ValueChange {
  to?: string;
  remove?: boolean;
  comment?: string;
  note?: string;
}

/* How to keep a dark area dark, the way design's map does it. */
const STAY_DARK =
  'If it should stay dark, wrap it in <ColorMode mode="dark" bg="surface-default">.';

const darkCard = (old: string, to: string) =>
  `Card's '${old}' variant was a dark card. It becomes '${to}', which follows the page and renders light. ${STAY_DARK}`;

export const COMPONENT_VALUES: Record<
  string,
  Record<string, Record<string, ValueChange>>
> = {
  /*
    Design's two card variants: white, beige and navy become `default`
    (surface-raised); yellow and hyper become `brand` (surface-brand).
  */
  Card: {
    variant: {
      white: { to: 'default' },
      beige: { to: 'default' },
      navy: {
        to: 'default',
        comment: darkCard('navy', 'default'),
        note: 'color-roles:mode-flip',
      },
      yellow: { to: 'brand' },
      hyper: {
        to: 'brand',
        comment: darkCard('hyper', 'brand'),
        note: 'color-roles:mode-flip',
      },
    },
  },
  /* Block Tabs sat on a navy-800 Background; now they follow the page. */
  Tabs: {
    variant: {
      block: {
        comment: `Tabs' 'block' variant no longer draws its own dark background; it follows the page and renders light. ${STAY_DARK}`,
        note: 'color-roles:mode-flip',
      },
    },
  },
  /*
    ProgressBar's `variant` prop is gone: every bar is a text-default bar
    on a sunken track. Only `blue` sat on a dark (navy) track.
  */
  ProgressBar: {
    variant: {
      default: { remove: true },
      blue: {
        remove: true,
        comment: `ProgressBar's 'blue' variant drew a blue bar on a navy track. The variant prop is removed, and every bar is a text-default bar on a sunken track. ${STAY_DARK}`,
        note: 'color-roles:mode-flip',
      },
      yellow: { remove: true },
    },
  },
};

/*
  Components whose look changed with no prop to rewrite: a gamut import of
  one adds its checklist item.
*/
export const COMPONENT_NOTES: Record<string, string> = {
  Alert: 'color-roles:alert',
};
