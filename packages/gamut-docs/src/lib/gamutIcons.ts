/*
 * Gamut icons as CSS images, for icons drawn many times on a page, such as
 * the copy chips on Color > Tokens. Each icon is rendered from
 * `@skillsoft/gamut-icons` at build time, so it changes when Gamut's icons
 * do. As a CSS image it's defined once, instead of once per chip, and it
 * can't repeat the mask id every rendered icon carries.
 */
import type { ComponentType } from 'react';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

/* The icon as a `url()` for `mask-image`, so it draws in the element's
   background color. Emotion's size class and the `<style>` it renders before
   the icon are left out: the CSS that uses the image sets the size. */
export const iconMaskImage = (Icon: ComponentType) => {
  const markup = renderToStaticMarkup(createElement(Icon));
  const svg = markup
    .slice(markup.indexOf('<svg'))
    .replace(/ class="[^"]*"/g, '');
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};
