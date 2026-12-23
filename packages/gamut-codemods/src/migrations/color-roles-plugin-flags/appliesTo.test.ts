import { expect, it } from 'vitest';

import { pluginFlags } from '.';

it('leaves changelogs and lockfiles alone', () => {
  expect(pluginFlags.appliesTo('packages/app/CHANGELOG.md')).toBe(false);
  expect(pluginFlags.appliesTo('yarn.lock')).toBe(false);
});

it('reads the docs and config it can change', () => {
  expect(pluginFlags.appliesTo('README.md')).toBe(true);
  expect(pluginFlags.appliesTo('.github/workflows/ci.yml')).toBe(true);
});
