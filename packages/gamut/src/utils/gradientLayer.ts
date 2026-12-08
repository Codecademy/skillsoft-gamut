/*
 * A brand gradient's circles are sized in `cqw` against the element's width.
 * An element can't be its own query container, so the element becomes one and
 * the gradient goes on a layer behind its content, over the flat `bg`
 * fallback. Without it `cqw` falls back to the viewport and the circles
 * render page-sized.
 */
export const gradientLayer = ({ gradient }: { gradient?: string }) =>
  gradient
    ? {
        position: 'relative' as const,
        isolation: 'isolate' as const,
        containerType: 'inline-size' as const,
        '&::before': {
          content: '""',
          position: 'absolute' as const,
          inset: 0,
          // eslint-disable-next-line @skillsoft/gamut/no-raw-z-index -- local to the isolated stacking context above
          zIndex: -1,
          borderRadius: 'inherit',
          backgroundImage: gradient,
        },
      }
    : {};
