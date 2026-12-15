import type { EmotionCache, Theme } from '@emotion/react';
import { CacheProvider, Global, ThemeProvider } from '@emotion/react';
import type { CSSObject } from '@skillsoft/variance';
import { MotionConfig } from 'framer-motion';
import { setNonce } from 'get-nonce';
import { useContext, useEffect, useMemo, useRef } from 'react';
import * as React from 'react';

import { createEmotionCache } from './cache';
import { Reboot, Typography } from './globals';
import { Variables } from './globals/Variables';
import { gamutTheme } from './themes/gamut';

export interface GamutProviderProps {
  children?: React.ReactNode;
  useGlobals?: boolean;
  /*
   * Whether to inject the theme's color tokens. A theme on the generated
   * color system carries its theme's tokens.css as `tokensCss`: that theme's
   * colors only, starting on :root in the theme's initial mode. Turn it off
   * only if the page loads the theme's CSS file itself
   * (`@skillsoft/gamut-styles/tokens/<theme>.css`, or the one a team's
   * `gamut-system build` wrote).
   */
  useTokens?: boolean;
  useCache?: boolean;
  /* The theme to provide. Defaults to `gamutTheme`. */
  theme?: Theme;
  variables?: Record<string, CSSObject>;
  /**
   * Pass a cache to the provider to override the default cache
   */
  cache?: EmotionCache;
  /**
   * Pass a nonce to the cache to prevent CSP errors
   */
  nonce?: string;
  /**
   * Whether to use logical properties for the theme
   */
  useLogicalProperties?: boolean;
}

export const GamutContext = React.createContext<{
  hasGlobals?: boolean;
  hasCache?: boolean;
  nonce?: string;
}>({
  hasGlobals: false,
  hasCache: false,
});

GamutContext.displayName = 'GamutContext';

/**
 * Returns the CSP nonce passed to GamutProvider, if any.
 */
export const useNonce = (): string | undefined =>
  useContext(GamutContext).nonce;

export const GamutProvider: React.FC<GamutProviderProps> = ({
  children,
  cache,
  theme = gamutTheme,
  variables,
  useGlobals = true,
  useTokens = true,
  useCache = true,
  nonce,
  useLogicalProperties = false,
}) => {
  const { hasGlobals, hasCache } = useContext(GamutContext);
  const shouldCreateCache = useCache && !hasCache;
  const shouldInsertGlobals = useGlobals && !hasGlobals;

  // Feed nonce to get-nonce singleton so react-style-singleton (e.g. via react-aria-components) can set it on injected style tags for CSP
  useEffect(() => {
    if (nonce) {
      setNonce(nonce);
    }
  }, [nonce]);

  // Do not initialize a new cache if one has been provided as props
  const activeCache = useRef<EmotionCache | false>(
    shouldCreateCache && (cache ?? createEmotionCache(nonce ? { nonce } : {}))
  );

  const contextValue = {
    hasGlobals: shouldInsertGlobals,
    hasCache: shouldCreateCache,
    useLogicalProperties,
    nonce,
  };

  // Merge useLogicalProperties into theme so variance can access it via props.theme.
  const themeWithLogicalProperties = useMemo(
    () => ({ ...theme, useLogicalProperties }),
    [theme, useLogicalProperties]
  );

  const globals = shouldInsertGlobals && (
    <>
      {/* First, so tokens.css's @layer order is declared before anything else. */}
      {useTokens && 'tokensCss' in theme && <Global styles={theme.tokensCss} />}
      <Typography theme={themeWithLogicalProperties} />
      <Reboot theme={themeWithLogicalProperties} />
      <Variables variables={theme._variables} />
      {variables && <Variables variables={variables} />}
    </>
  );

  const content = useMemo(
    () => (
      <ThemeProvider theme={themeWithLogicalProperties}>
        {nonce ? (
          <MotionConfig nonce={nonce}>{children}</MotionConfig>
        ) : (
          children
        )}
      </ThemeProvider>
    ),
    [themeWithLogicalProperties, nonce, children]
  );

  if (activeCache.current) {
    return (
      <GamutContext.Provider value={contextValue}>
        <CacheProvider value={activeCache.current}>
          {globals}
          {content}
        </CacheProvider>
      </GamutContext.Provider>
    );
  }

  return (
    <GamutContext.Provider value={contextValue}>
      {globals}
      {content}
    </GamutContext.Provider>
  );
};
