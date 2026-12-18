import { setupRtl } from '@skillsoft/gamut-tests';
import { describe, expect, it } from 'vitest';

import type { BodyPortalProps } from '.';
import { BodyPortal } from '.';

const BodyPortalTest = (props?: Partial<BodyPortalProps>) => (
  <main>
    <BodyPortal {...props}>
      <div data-testid="portal-content">Howdy!</div>
    </BodyPortal>
  </main>
);

const renderView = setupRtl(BodyPortalTest, {});

describe('BodyPortal', () => {
  it('renders children outside its mounting container', () => {
    const { view } = renderView();

    const content = view.getByTestId('portal-content');
    expect(content.closest('main')).toBe(null);
    expect(document.body).toContainElement(content);
  });

  it('applies the floating z-index token by default', () => {
    const { view } = renderView();

    const content = view.getByTestId('portal-content');
    expect(content.parentElement).toHaveStyle({
      zIndex: '200',
    });
  });

  it('resolves a custom z-index token to its number', () => {
    const { view } = renderView({ zIndex: 'modal' });

    const content = view.getByTestId('portal-content');
    expect(content.parentElement).toHaveStyle({
      zIndex: '500',
    });
  });

  it('passes through a raw numeric z-index escape hatch', () => {
    // eslint-disable-next-line @skillsoft/gamut/no-raw-z-index -- testing the raw-number escape hatch itself
    const { view } = renderView({ zIndex: 550 });

    const content = view.getByTestId('portal-content');
    expect(content.parentElement).toHaveStyle({
      // eslint-disable-next-line @skillsoft/gamut/no-raw-z-index -- testing the raw-number escape hatch itself
      zIndex: 550,
    });
  });
});
