import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import * as gamutStyles from '@skillsoft/gamut-styles';
import { describe, expect, it } from 'vitest';

import {
  DEPTHS,
  depthTokens,
  formatLayer,
  LAYERS,
  layerTokens,
} from './elevation';

/* PR 102 adds both scales, so these tests start running once it merges. */
const styles: object = gamutStyles;
const { theme }: { theme: object } = gamutStyles;

describe('LAYERS', () => {
  it('goes from lowest to highest', () => {
    const values = Object.values(LAYERS);
    expect(values).toEqual([...values].sort((a, b) => a - b));
  });

  it.runIf('zIndexes' in styles)('matches the exported scale', () => {
    expect(styles).toMatchObject({ zIndexes: LAYERS });
    expect(Object.keys((styles as { zIndexes: object }).zIndexes)).toEqual(
      Object.keys(LAYERS)
    );
  });
});

describe('DEPTHS', () => {
  it.runIf('depth' in theme)('matches the theme', () => {
    expect((theme as { depth: object }).depth).toEqual(DEPTHS);
  });

  it('matches the shadows on the example components', () => {
    const css = readFileSync(
      fileURLToPath(
        new URL('../components/exampleComponents.css', import.meta.url)
      ),
      'utf8'
    );
    const shadows = [...css.matchAll(/--example-shadow-([\w-]+):([^;]+);/g)];
    expect(
      Object.fromEntries(
        shadows.map(([, token, value]) => [
          token,
          value.trim().replace(/\s+/g, ' '),
        ])
      )
    ).toEqual(DEPTHS);
  });
});

describe('layerTokens', () => {
  it('has a value and a use for every layer', () => {
    expect(layerTokens.map(({ token }) => token)).toEqual(Object.keys(LAYERS));
    expect(layerTokens.find(({ token }) => token === 'modal')).toMatchObject({
      value: 500,
    });
    layerTokens.forEach(({ use }) => expect(use).toBeTruthy());
  });
});

describe('depthTokens', () => {
  const find = (name: string) =>
    depthTokens.find(({ token }) => token === name);

  it('gives the size of each of its two shadows', () => {
    expect(find('medium')?.shadows).toEqual(['0 4px 8px 0', '0 8px 24px 0']);
  });
});

describe('formatLayer', () => {
  it('has a minus sign, not a hyphen', () => {
    expect(formatLayer(-100)).toBe('−100');
    expect(formatLayer(100)).toBe('100');
  });
});
