import { it, expect } from 'vitest';

import { COMPONENTS } from '../../../../gamut-system/src/migration';

import { componentMap } from './componentMap';

/* componentMap.ts is generated from COMPONENTS; this fails when it is stale. Run scripts/gen-component-map.ts. */
it('matches the component map in gamut-system', () => {
  expect(JSON.parse(JSON.stringify(COMPONENTS))).toEqual(componentMap);
});
