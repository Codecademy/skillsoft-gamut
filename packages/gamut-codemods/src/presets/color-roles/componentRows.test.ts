import { expect, it } from 'vitest';

import { pointer, rowsFor } from './componentRows';

it('names the component slot that uses a palette color', () => {
  expect(pointer('red-600')).toContain(
    "In the component map: Alert's Error variant, Fill slot: surface-error."
  );
});

it('counts the rows past the first three', () => {
  const total = rowsFor('primary').length;
  expect(total).toBeGreaterThan(3);
  expect(pointer('primary')).toContain(`; and ${total - 3} more.`);
});

it('gives only the job table when the component map has no row for the name', () => {
  expect(pointer('navy-300')).toMatch(/^Pick the role for its job:/);
});
