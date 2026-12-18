import type { ColorAlias } from './manifest';

/*
  Renames design's map doesn't list, which the codemod still applies. Hand
  written, like retired.ts, so the generator can't drop them.
*/
export const added: Record<string, ColorAlias> = {
  backdrop: {
    kind: 'rename',
    to: ['shadow-scrim'],
    rule: 'The scrim behind a Modal, Dialog or Flyout. The role is the same color under its new name.',
  },
};
