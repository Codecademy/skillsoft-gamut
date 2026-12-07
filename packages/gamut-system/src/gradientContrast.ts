import { parse, wcagContrast } from 'culori';

import { FALLOFF } from './roles';
import type { ColorSystem } from './system';
import { paletteKey } from './system';

/*
 * Text contrast over a gradient, sampled on a grid. validate.ts measures a
 * surface's flat fill only. A gradient paints palette colors at falloff
 * alphas over that fill, so its worst point can sit away from the fill.
 *
 * Widths are the alert-sized boxes the gradient is tested at: `cqw` scales
 * the circles with the box, so the worst point moves with width.
 */
export const SAMPLE_WIDTHS = [320, 640, 980];
const SAMPLE_HEIGHT = 96;
const COLUMNS = 24;
const ROWS = 8;

type Rgb = [number, number, number];

const rgbOf = (hex: string): Rgb => {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as Rgb;
};

/* Linear between falloff stops; past the last stop the layer is clear. */
const alphaAt = (percent: number): number => {
  for (let i = 1; i < FALLOFF.length; i += 1) {
    const [p1, a1] = FALLOFF[i - 1];
    const [p2, a2] = FALLOFF[i];
    if (percent <= p2) return a1 + ((percent - p1) / (p2 - p1)) * (a2 - a1);
  }
  return 0;
};

/* `100%` of the box or a length in px, for one axis of a background-position. */
const toPx = (token: string, size: number): number =>
  token.endsWith('%') ? (parseFloat(token) / 100) * size : parseFloat(token);

export interface GradientContrast {
  ratio: number;
  width: number;
  x: number;
  y: number;
}

/*
 * The lowest WCAG ratio between `ink` and the gradient's composite, over the
 * grid at each width. Layers are painted as CSS paints them: the first circle
 * is on top, so the last one goes down first. Composite is sRGB, which is how
 * browsers blend gradient stops.
 */
export const worstGradientContrast = (
  system: ColorSystem,
  mode: keyof ColorSystem['roles'],
  token: string,
  inkHex: string
): GradientContrast => {
  const base = system.roles[mode][token];
  const gradient = system.gradients[mode][token];
  const ink = parse(inkHex);
  if (!ink) throw new Error(`Not a color: ${inkHex}`);
  const layers = gradient
    ? [...gradient.circles].reverse().map((circle) => ({
        circle,
        rgb: rgbOf(system.palette[paletteKey(circle.ref)].hex),
        center: circle.at.split(/\s+/),
      }))
    : [];

  let worst: GradientContrast | undefined;
  for (const width of SAMPLE_WIDTHS) {
    for (let row = 0; row <= ROWS; row += 1) {
      for (let col = 0; col <= COLUMNS; col += 1) {
        const x = (col / COLUMNS) * width;
        const y = (row / ROWS) * SAMPLE_HEIGHT;
        let out: Rgb = rgbOf(base.hex);
        for (const { circle, rgb, center } of layers) {
          const cx = toPx(center[0], width);
          const cy = toPx(center[1], SAMPLE_HEIGHT);
          const radius = circle.radius * width;
          const percent = (Math.hypot(x - cx, y - cy) / radius) * 100;
          const a = alphaAt(percent);
          if (a > 0) {
            out = out.map((c, i) => a * rgb[i] + (1 - a) * c) as Rgb;
          }
        }
        const ratio = wcagContrast(
          { mode: 'rgb', r: out[0], g: out[1], b: out[2] },
          ink
        );
        if (!worst || ratio < worst.ratio) {
          worst = { ratio, width, x, y };
        }
      }
    }
  }
  return worst as GradientContrast;
};
