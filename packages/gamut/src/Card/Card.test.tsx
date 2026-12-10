import {
  GamutProvider,
  originalCodecademyTheme,
  skillsoftTheme,
  theme,
} from '@skillsoft/gamut-styles';
import { MockGamutProvider, setupRtl } from '@skillsoft/gamut-tests';
import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Card } from '.';
import { useCardDepth } from './styles';

const renderCard = setupRtl(Card, { children: 'Card content' });

const renderDepth = (...args: Parameters<typeof useCardDepth>) =>
  renderHook(() => useCardDepth(...args), {
    wrapper: MockGamutProvider,
  }).result.current;

describe('useCardDepth', () => {
  it('maps the theme’s rest and hover depth onto the motion variants', () => {
    const { animate, initial } = renderDepth();

    expect(initial).toMatchObject({ boxShadow: theme.depth.low });
    expect(animate).toMatchObject({ boxShadow: theme.depth['low-hover'] });
  });

  it.each([
    ['Original Codecademy', originalCodecademyTheme, 'translate(4px, -4px)'],
    ['Skillsoft', skillsoftTheme, 'none'],
  ])('takes the %s hover lift', (_, brandTheme, lift) => {
    const { animate, initial } = renderHook(() => useCardDepth(), {
      wrapper: ({ children }) => (
        <GamutProvider theme={brandTheme} useCache={false} useGlobals={false}>
          {children}
        </GamutProvider>
      ),
    }).result.current;

    expect(initial.transform).toBe('none');
    expect(animate.transform).toBe(lift);
  });

  it('applies outline shadows but shares the rest and hover transforms', () => {
    const { animate, animateOutline, initial, initialOutline } = renderDepth();

    expect(initialOutline.boxShadow).not.toBe(theme.depth.low);
    expect(initialOutline.transform).toBe(initial.transform);
    expect(animateOutline.boxShadow).not.toBe(theme.depth['low-hover']);
    expect(animateOutline.transform).toBe(animate.transform);
  });

  it('passes borderRadius through to every variant', () => {
    const variants = renderDepth('8px');

    Object.values(variants).forEach((variant) => {
      expect(variant.borderRadius).toBe('8px');
    });
  });

  // Design's card map: only an interactive card has a shadow.
  it('gives a card that is not interactive no shadow at rest', () => {
    const { initial } = renderDepth(undefined, false);

    expect(initial.boxShadow).toBe('none');
  });
});

describe('Card', () => {
  const cardEl = (view: ReturnType<typeof renderCard>['view']) =>
    view.getByText('Card content');

  /*
   * Design's card map, Interactive: a `state-hover` veil and
   * the raised-hover shadow; the border stays `border-subtle`.
   */
  it.each(['default', 'brand'] as const)(
    'veils an interactive %s card on hover without changing its border',
    (variant) => {
      const { view } = renderCard({ isInteractive: true, variant });

      expect(cardEl(view)).toHaveStyleRule(
        'background-color',
        theme.colors['state-hover'],
        { target: /:hover>.+::after$/ }
      );
      expect(cardEl(view)).not.toHaveStyleRule('border-color', /.*/, {
        target: ':hover>',
      });
      expect(cardEl(view)).toHaveStyleRule(
        'border-color',
        theme.colors['border-subtle']
      );
    }
  );

  it('does not veil a card that is not interactive', () => {
    const { view } = renderCard();

    expect(cardEl(view)).not.toHaveStyleRule(
      'background-color',
      theme.colors['state-hover'],
      { target: /:hover>.+::after$/ }
    );
  });
});
