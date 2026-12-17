import {
  codecademyTheme,
  GamutProvider,
  gamutTheme,
} from '@skillsoft/gamut-styles';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PatternBackdrop } from './PatternBackdrop';

const renderIn = (theme: typeof gamutTheme) =>
  render(
    <GamutProvider theme={theme} useCache={false} useGlobals={false}>
      <PatternBackdrop>Float on okay</PatternBackdrop>
    </GamutProvider>
  );

describe('PatternBackdrop', () => {
  it('draws the checker pattern in Codecademy', () => {
    const view = renderIn(codecademyTheme);
    view.getByText('Float on okay');
    view.getByTitle('Checker Dense');
  });

  it('draws the pattern in dark mode on a light page', () => {
    const view = renderIn(codecademyTheme);
    expect(
      view.getByTitle('Checker Dense').closest('[data-color-mode]')
    ).toHaveAttribute('data-color-mode', 'dark');
    expect(
      view.getByText('Float on okay').closest('[data-color-mode="dark"]')
    ).toBeNull();
  });

  it('leaves the pattern out in Skillsoft', () => {
    const view = renderIn(gamutTheme);
    view.getByText('Float on okay');
    expect(view.queryByTitle('Checker Dense')).toBeNull();
  });
});
