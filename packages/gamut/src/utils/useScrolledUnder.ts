import type { RefObject } from 'react';
import { useEffect, useState } from 'react';

/**
 * Whether content is scrolled under a sticky bar: `true` while the scroll
 * container is scrolled away from its top. Pass the container's ref, or
 * nothing to follow the window.
 *
 * Sticky bars, such as an app bar or a sticky table header, take the `low`
 * depth while this is `true` and no shadow at rest.
 *
 * @example
 * const lifted = useScrolledUnder();
 * <Box as="header" position="sticky" top={0} zIndex="appBar" boxShadow={lifted ? 'low' : 'none'} />
 */
export const useScrolledUnder = (
  scrollRef?: RefObject<HTMLElement | null>
): boolean => {
  const [scrolledUnder, setScrolledUnder] = useState(false);

  useEffect(() => {
    const element = scrollRef ? scrollRef.current : null;
    if (scrollRef && !element) return;

    const target: HTMLElement | Window = element ?? window;
    const read = () =>
      setScrolledUnder((element ? element.scrollTop : window.scrollY) > 0);

    read();
    target.addEventListener('scroll', read, { passive: true });
    return () => target.removeEventListener('scroll', read);
  }, [scrollRef]);

  return scrolledUnder;
};
