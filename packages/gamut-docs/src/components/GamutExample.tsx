/*
 * A Storybook-style canvas for rendering live Gamut components on a page.
 * Rendered on the server with no client directive, so examples ship as static
 * HTML plus Emotion's CSS — enough for anything driven purely by CSS, like
 * media and container queries.
 *
 * `GamutProvider` isn't used here: it always injects Gamut's global reset and
 * typography, which would restyle the surrounding Starlight page. Instead the
 * gamut theme goes through Emotion's `ThemeProvider`. Its colors come from
 * `@skillsoft/gamut-styles/tokens/gamut.css`, which astro.config.mjs loads on
 * every page: the theme's own `_variables` carry no `--color-*` values, so the
 * theme here has to be the one whose tokens are loaded. The light-mode roles
 * apply on `:root`, matching Storybook's default canvas.
 */
import type { CSSObject } from '@emotion/react';
import { ThemeProvider } from '@emotion/react';
import styled from '@emotion/styled';
import { gamutTheme } from '@skillsoft/gamut-styles';
import type { ReactNode } from 'react';

/*
 * Each scope of the theme's remaining variables (spacing, elements) is its own
 * style object, so Emotion merges any per-breakpoint variables they nest under
 * media query keys instead of one overwriting the other.
 */
const Canvas = styled.div(
  ...(Object.values(gamutTheme._variables) as CSSObject[]),
  {
    background: 'var(--color-surface-default)',
    color: 'var(--color-text-default)',
    border: '1px solid var(--sl-color-gray-5)',
    borderRadius: '0.5rem',
    overflow: 'hidden',
    margin: '1rem 0',
  }
);

export const GamutExample = ({ children }: { children: ReactNode }) => (
  <ThemeProvider theme={gamutTheme}>
    <Canvas className="not-content">{children}</Canvas>
  </ThemeProvider>
);
