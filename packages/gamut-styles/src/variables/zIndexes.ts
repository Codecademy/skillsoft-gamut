import type { Globals } from 'csstype';

/**
 * Semantic z-index scale. Every z-index in Gamut should reference a token here rather than a
 * magic number.
 *
 * Prefer a token name with the `zIndex` system prop (e.g. `zIndex="modal"`). Use this object's
 * numeric values only for an offset (e.g. `zIndexes.foreground - 2`) or where a plain number is
 * required, such as a third-party option. A raw in-between number (e.g. `zIndex={550}`) is an
 * escape hatch.
 *
 * Values are spaced by 100 so in-between escape-hatch numbers are available. `floating` (200) is
 * the floor of the portal band and the default for `BodyPortal`.
 */
export const zIndexes = {
  /** Decorative layer behind content (underlines, backdrops, shadows). */
  underlay: -100,
  /** Ground layer — establishes a local stacking context without lifting above siblings. */
  base: 0,
  /**
   * The raised in-flow layer: an element in front of what sits/scrolls behind it, but below
   * all portal overlays. Covers content lifted above an `underlay` (e.g. text over its
   * underline) and sticky content headers (e.g. a sticky table `thead`).
   */
  foreground: 100,
  /**
   * Portal floor: the default for `BodyPortal`, and the layer for persistent floating page
   * furniture at rest (e.g. an AI chat launcher, help bubble). Above page content, below the
   * app nav and all overlays.
   */
  floating: 200,
  /** Global app header / nav bar. Aliased by the legacy `elements.headerZ` constant. */
  appBar: 300,
  /** Portaled side panel (the `Flyout` component = `Drawer` inside `Overlay`). */
  flyout: 400,
  /** `Overlay`, `Modal`, and `Dialog` (they share one portal primitive). */
  modal: 500,
  /** Portal-mode `Popover` and the portaled `SelectDropdown` menu — above modal. */
  popover: 600,
  /**
   * Top-most transient overlays that must never be clipped: floating tooltips (`FloatingTip`)
   * and toasts / notifications (`Toaster`). Highest layer — nothing in Gamut sits above it.
   */
  topmost: 700,
} as const;

/**
 * A `zIndexes` token name (e.g. `'foreground'`), a raw number as an escape hatch
 * (e.g. `550`, or `zIndexes.foreground + 1`), or a CSS global (`'initial'`, `'inherit'`, …).
 * Use this for component `zIndex` props that forward to a `Box`-like `zIndex` system prop or
 * `BodyPortal`. The scale still resolves token names to `var(--zIndexes-*)` at runtime; this
 * type just also permits the numeric/global escape hatches the scale type alone would reject.
 */
export type ZIndexType = keyof typeof zIndexes | number | Globals;
