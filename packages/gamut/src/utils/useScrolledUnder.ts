import type { RefObject } from 'react';
import { useEffect, useState } from 'react';

import { useIsCodecademyTheme } from './elevation';

/**
 * Whether content is scrolled under a sticky bar: `true` while the scroll
 * container is scrolled away from its top. Pass the container's ref, or
 * nothing to follow the window.
 *
 * Sticky bars, such as an app bar or a sticky table header, take the `low`
 * depth while this is `true` and no shadow at rest. Pair it with
 * `useStickyLift`, since not every theme lifts sticky bars.
 *
 * @example
 * const scrolledUnder = useScrolledUnder();
 * const stickyLift = useStickyLift();
 * <Box as="header" position="sticky" top={0} zIndex="appBar" boxShadow={scrolledUnder && stickyLift ? 'low' : 'none'} />
 */
export const useScrolledUnder = (
  scrollRef?: RefObject<HTMLElement | null>
): boolean => {
  const [scrolledUnder, setScrolledUnder] = useState(false);
  const [element, setElement] = useState<HTMLElement | null>(null);
  const followsWindow = !scrollRef;

  // A ref doesn't re-render when its element changes, so check after every render.
  // eslint-disable-next-line react-hooks/exhaustive-deps -- runs every render on purpose; it only sets state when the element changed
  useEffect(() => {
    const current = scrollRef?.current ?? null;
    if (current !== element) setElement(current);
  });

  useEffect(() => {
    if (!followsWindow && !element) {
      setScrolledUnder(false);
      return;
    }

    const target: HTMLElement | Window = element ?? window;
    const read = () =>
      setScrolledUnder((element ? element.scrollTop : window.scrollY) > 0);

    read();
    target.addEventListener('scroll', read, { passive: true });
    return () => target.removeEventListener('scroll', read);
  }, [element, followsWindow]);

  return scrolledUnder;
};

/**
 * Whether the theme lifts sticky bars to the `low` depth while content
 * scrolls under them. The Codecademy theme's `low` is a hard offset, which
 * doesn't suit a full-width bar, so its sticky bars stay flat.
 */
export const useStickyLift = (): boolean => !useIsCodecademyTheme();
