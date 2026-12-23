import type { ComponentSlot } from './componentMap';
import { componentMap } from './componentMap';

/* How many matching rows a warning lists before it says "and N more". */
const LISTED = 3;

export interface Row {
  component: string;
  variant?: string;
  slot: string;
  role: string;
}

/* Every slot whose old value is `name`, as the row a warning names. */
export const rowsFor = (name: string): Row[] => {
  const rows: (Omit<Row, 'slot' | 'role'> & { slot: ComponentSlot })[] = [];
  for (const c of componentMap) {
    for (const slot of c.shared ?? []) {
      rows.push({ component: c.name, slot });
    }
    for (const v of c.variants) {
      for (const slot of v.slots) {
        rows.push({ component: c.name, variant: v.name, slot });
      }
    }
  }
  return rows
    .filter((r) => r.slot.legacy === name)
    .map(({ component, variant, slot }) => ({
      component,
      variant,
      slot: slot.slot,
      role: slot.role,
    }));
};

const rowText = ({ component, variant, slot, role }: Row) =>
  variant
    ? `${component}'s ${variant} variant, ${slot} slot: ${role}`
    : `${component}'s ${slot} slot: ${role}`;

/*
  What a warning tells a person to do about `name`: the component map rows
  that use it, then where the rest of the map and the job table are.
*/
export const pointer = (name: string) => {
  const rows = rowsFor(name);
  const shown = rows.slice(0, LISTED).map(rowText).join('; ');
  const more = rows.length > LISTED ? `; and ${rows.length - LISTED} more` : '';
  const sentence = rows.length ? `In the component map: ${shown}${more}. ` : '';
  return `${sentence}Pick the role for its job: the Color system page in the Gamut docs, “Pick a role by its job”, or the component map in @skillsoft/gamut-codemods (dist/presets/color-roles/componentMap.js).`;
};
