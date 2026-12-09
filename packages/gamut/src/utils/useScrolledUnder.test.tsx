import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { useScrolledUnder } from './useScrolledUnder';

const scrollTo = (target: HTMLElement | Window, top: number) =>
  act(() => {
    if (target === window) {
      Object.defineProperty(window, 'scrollY', {
        configurable: true,
        value: top,
      });
    } else {
      (target as HTMLElement).scrollTop = top;
    }
    target.dispatchEvent(new Event('scroll'));
  });

describe('useScrolledUnder', () => {
  afterEach(() => {
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 });
  });

  it('follows the window when no ref is passed', () => {
    const { result } = renderHook(() => useScrolledUnder());
    expect(result.current).toBe(false);

    scrollTo(window, 40);
    expect(result.current).toBe(true);

    scrollTo(window, 0);
    expect(result.current).toBe(false);
  });

  it('follows the scroll container it is given', () => {
    const element = document.createElement('div');
    const ref = { current: element };
    const { result } = renderHook(() => useScrolledUnder(ref));
    expect(result.current).toBe(false);

    scrollTo(element, 40);
    expect(result.current).toBe(true);

    scrollTo(window, 40);
    scrollTo(element, 0);
    expect(result.current).toBe(false);
  });

  it('reads the starting position', () => {
    const element = document.createElement('div');
    element.scrollTop = 20;
    const { result } = renderHook(() => useScrolledUnder({ current: element }));
    expect(result.current).toBe(true);
  });
});
