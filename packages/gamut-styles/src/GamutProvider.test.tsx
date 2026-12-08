import createCache from '@emotion/cache';
import { ThemeContext } from '@emotion/react';
import { screen } from '@testing-library/react';
import { setNonce } from 'get-nonce';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createEmotionCache } from './cache';
import { GamutProvider, useNonce } from './GamutProvider';
import { skillsoftTheme } from './themes';

const withoutTokens = ({ tokensCss, ...rest }: typeof skillsoftTheme) =>
  rest as typeof skillsoftTheme;
import { setupRtl } from './testUtils';

vi.mock('./cache', () => {
  const cacheMock = vi.fn();
  return { createEmotionCache: cacheMock };
});

vi.mock('get-nonce', () => ({
  setNonce: vi.fn(),
}));

const renderView = setupRtl(GamutProvider, { theme: skillsoftTheme });

/* Emotion may insert with insertRule, which leaves textContent empty. */
const emotionCss = () =>
  Array.from(document.querySelectorAll<HTMLStyleElement>('style[data-emotion]'))
    .map(
      (el) =>
        (el.textContent ?? '') +
        Array.from(el.sheet?.cssRules ?? [])
          .map((rule) => rule.cssText)
          .join('')
    )
    .join('');

describe(GamutProvider, () => {
  beforeEach(() => {
    vi.resetAllMocks();
    (setNonce as jest.Mock).mockClear();
  });

  it('renders with a cache by default', () => {
    renderView();

    expect(createEmotionCache).toHaveBeenCalled();
  });

  it('does not create a cache when configured not to', () => {
    renderView({ useCache: false });

    expect(createEmotionCache).not.toHaveBeenCalled();
  });
  it('renders global styles', () => {
    renderView();
    const allStyles = Array.from(document.querySelectorAll('style')).filter(
      (el) => Boolean(el.getAttribute('data-emotion'))
    );

    expect(allStyles.length).toBeGreaterThan(0);
  });
  it('does not render global styles when configured', () => {
    renderView({ useGlobals: false });
    const allStyles = Array.from(document.querySelectorAll('style')).filter(
      (el) => Boolean(el.getAttribute('data-emotion'))
    );

    expect(allStyles.length).toBe(0);
  });

  it('wraps all elements in a ThemeProvider', () => {
    // tokensCss is multi-line; check the context value directly instead of matching its text.
    const themeWithoutTokens = withoutTokens(skillsoftTheme);
    let seen: { name?: string; useLogicalProperties?: boolean } | undefined;
    renderView({
      theme: themeWithoutTokens,
      children: (
        <ThemeContext.Consumer>
          {(value) => {
            seen = value as typeof seen;
            return null;
          }}
        </ThemeContext.Consumer>
      ),
    });

    expect(seen?.name).toBe(themeWithoutTokens.name);
    expect(seen?.useLogicalProperties).toBe(false);
  });
  it('it can have another GamutProvider as a child with creating multiple caches or globals', () => {
    renderView({
      useGlobals: false,
      children: <GamutProvider theme={skillsoftTheme} />,
    });

    const allStyles = Array.from(document.querySelectorAll('style')).filter(
      (el) => Boolean(el.getAttribute('data-emotion'))
    );

    expect(createEmotionCache).toHaveBeenCalledTimes(1);
    expect(allStyles.length).toBeGreaterThan(0);
  });

  it('can accept a custom cache', () => {
    renderView({ cache: createCache({ key: 'gamut' }) });

    expect(createEmotionCache).toHaveBeenCalledTimes(0);
  });

  it('calls setNonce with the nonce prop', () => {
    renderView({ nonce: 'my-csp-nonce' });

    expect(setNonce).toHaveBeenCalledWith('my-csp-nonce');
  });

  it('useNonce returns the nonce from context when provided', () => {
    const NonceConsumer = () => {
      const nonce = useNonce();
      return <span data-testid="nonce-value">{nonce ?? 'none'}</span>;
    };
    renderView({
      nonce: 'context-nonce',
      children: <NonceConsumer />,
    });

    expect(screen.getByTestId('nonce-value')).toHaveTextContent(
      'context-nonce'
    );
  });

  it('useNonce returns undefined when no nonce is provided', () => {
    const NonceConsumer = () => {
      const nonce = useNonce();
      return <span data-testid="nonce-value">{nonce ?? 'none'}</span>;
    };
    renderView({ children: <NonceConsumer /> });

    expect(screen.getByTestId('nonce-value')).toHaveTextContent('none');
  });

  it('passes nonce to createEmotionCache when provided', () => {
    renderView({ nonce: 'emotion-csp-nonce' });

    expect(createEmotionCache).toHaveBeenCalledWith({
      nonce: 'emotion-csp-nonce',
    });
  });

  it('can render custom variables', () => {
    renderView({
      variables: { cool: { '--cool': 'blue' } },
    });

    const rootElement = document.documentElement;
    const rootStyles = getComputedStyle(rootElement);
    const blue = rootStyles.getPropertyValue('--cool');

    expect(blue).toBe('blue');
  });

  describe('color tokens', () => {
    it('injects tokens.css for a theme on the generated color system', () => {
      renderView({ theme: skillsoftTheme });

      expect(emotionCss()).toContain('--color-palette-primary-800:');
    });

    it('does not inject tokens when configured not to', () => {
      renderView({ theme: skillsoftTheme, useTokens: false });

      expect(emotionCss()).not.toContain('--color-palette-primary-800:');
    });

    it('does not inject tokens without globals', () => {
      renderView({ theme: skillsoftTheme, useGlobals: false });

      expect(emotionCss()).not.toContain('--color-palette-primary-800:');
    });

    it('does not inject tokens for themes that do not carry them', () => {
      renderView({ theme: withoutTokens(skillsoftTheme) });

      expect(emotionCss()).not.toContain('--color-palette-primary-800:');
    });
  });
});
