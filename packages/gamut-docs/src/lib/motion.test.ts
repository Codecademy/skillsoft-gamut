import * as gamutStyles from '@skillsoft/gamut-styles';
import { describe, expect, it } from 'vitest';

import {
  DURATIONS,
  durationTokens,
  easingCss,
  easingProgress,
  EASINGS,
  easingTokens,
  HOVER_INTENT_DELAY,
  MOTION_REDUCE,
  MOTION_SAFE,
  MOTION_VARIABLES_CSS,
  PATTERNS,
} from './motion';

/* The motion proposal adds these, so the tests that compare them start running
   once it's built. */
const styles: object = gamutStyles;
const isReleased = 'easingValues' in styles;

const durations = Object.keys(DURATIONS);

describe('DURATIONS', () => {
  it('goes from shortest to longest', () => {
    const values = Object.values(DURATIONS);
    expect(values).toEqual([...values].sort((a, b) => a - b));
  });

  it.runIf(isReleased)('matches the exported scale', () => {
    expect(styles).toMatchObject({
      timing: Object.fromEntries(
        durationTokens.map(({ token, value }) => [token, value])
      ),
    });
    expect(
      Object.entries((styles as { timingValues: object }).timingValues)
    ).toEqual(Object.entries(DURATIONS));
  });
});

describe('EASINGS', () => {
  it.runIf(isReleased)('matches the exported curves', () => {
    expect((styles as { easingValues: object }).easingValues).toEqual(EASINGS);
    expect((styles as { easing: object }).easing).toEqual(
      Object.fromEntries(easingTokens.map(({ token, value }) => [token, value]))
    );
  });
});

describe('the other exports', () => {
  it.runIf(isReleased)('match', () => {
    expect(styles).toMatchObject({
      hoverIntentDelay: HOVER_INTENT_DELAY,
      motionReduce: MOTION_REDUCE,
      motionSafe: MOTION_SAFE,
    });
  });
});

describe('easingCss', () => {
  it('writes a curve as CSS', () => {
    expect(easingCss('standard')).toBe('cubic-bezier(0.4, 0, 0.2, 1)');
    expect(easingCss('linear')).toBe('linear');
  });
});

describe('MOTION_VARIABLES_CSS', () => {
  it('has a variable for every token', () => {
    expect(MOTION_VARIABLES_CSS).toContain('--motion-duration-fast: 150ms;');
    expect(MOTION_VARIABLES_CSS.match(/--motion-/g)).toHaveLength(
      durationTokens.length + easingTokens.length
    );
  });
});

describe('PATTERNS', () => {
  it('leaves one duration shorter than it arrives', () => {
    const leaving = PATTERNS.flatMap(({ in: arrive, out }) =>
      typeof out === 'string' ? [] : [[arrive.duration, out.duration]]
    );
    expect(leaving).not.toHaveLength(0);
    leaving.forEach(([arrive, leave]) => {
      expect(durations.indexOf(arrive) - durations.indexOf(leave)).toBe(1);
    });
  });
});

describe('easingProgress', () => {
  it('starts at 0 and ends at 1', () => {
    expect(easingProgress('enter', 0)).toBeCloseTo(0);
    expect(easingProgress('enter', 1)).toBeCloseTo(1);
  });

  it('is ahead of the time when arriving and behind it when leaving', () => {
    expect(easingProgress('enter', 0.5)).toBeGreaterThan(0.5);
    expect(easingProgress('exit', 0.5)).toBeLessThan(0.5);
    expect(easingProgress('linear', 0.5)).toBeCloseTo(0.5);
  });
});
