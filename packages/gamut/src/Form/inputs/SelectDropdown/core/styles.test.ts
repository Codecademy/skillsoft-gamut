import { gamutTheme } from '@skillsoft/gamut-styles';
import { describe, expect, it } from 'vitest';

import { getMemoizedStyles } from './styles';

const menuPortalZIndex = (zIndex?: Parameters<typeof getMemoizedStyles>[1]) =>
  (getMemoizedStyles(gamutTheme, zIndex).menuPortal as any)({}, {}).zIndex;

describe('getMemoizedStyles menuPortal', () => {
  it('puts the menu on the popover layer by default', () => {
    expect(menuPortalZIndex()).toBe(gamutTheme.zIndexes.popover);
  });

  it('raises the menu for a higher token or number', () => {
    expect(menuPortalZIndex('topmost')).toBe(gamutTheme.zIndexes.topmost);
    expect(menuPortalZIndex(650)).toBe(650);
  });

  it('keeps popover as the floor for a lower token or number', () => {
    expect(menuPortalZIndex('foreground')).toBe(gamutTheme.zIndexes.popover);
    expect(menuPortalZIndex(5)).toBe(gamutTheme.zIndexes.popover);
  });

  it('passes a CSS global through', () => {
    expect(menuPortalZIndex('inherit')).toBe('inherit');
  });
});
