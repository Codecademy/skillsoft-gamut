import { componentMap } from './componentMap';
import type { ComponentSlot } from './componentMap';

/* How many matching rows a warning lists before it says "and N more". */
const LISTED = 3;

interface Row {
  component: string;
  variant?: string;
  slot: string;
  role: string;
}

/*
  Each slot whose old value is `legacy`, so a palette warning can name the
  role the component map gives it. A slot's `legacy` is an alias, a palette
  key or a note; only the palette keys match a palette name.
*/
const rowsByLegacy = new Map<string, Row[]>();
const add = (legacy: string, row: Row) => {
  const rows = rowsByLegacy.get(legacy) ?? [];
  rows.push(row);
  rowsByLegacy.set(legacy, rows);
};
const addSlots = (
  component: string,
  slots: ComponentSlot[],
  variant?: string
) =>
  slots.forEach((s) =>
    add(s.legacy, { component, variant, slot: s.slot, role: s.role })
  );

for (const c of componentMap) {
  addSlots(c.name, c.shared ?? []);
  for (const v of c.variants) addSlots(c.name, v.slots, v.name);
}

const rowText = ({ component, variant, slot, role }: Row) =>
  variant
    ? `${component}'s ${variant} variant, ${slot} slot: ${role}`
    : `${component}'s ${slot} slot: ${role}`;

/*
  Where the component map gives `name` a role, as a sentence, or '' when it
  doesn't. Names the first few rows and counts the rest.
*/
const rowsSentence = (name: string) => {
  const rows = rowsByLegacy.get(name) ?? [];
  if (rows.length === 0) return '';
  const shown = rows.slice(0, LISTED).map(rowText).join('; ');
  const more = rows.length > LISTED ? `; and ${rows.length - LISTED} more` : '';
  return `In the component map: ${shown}${more}. `;
};

/*
  What a warning tells a person to do about `name`: the component map rows
  that use it, then where the rest of the map and the job table are.
*/
export const pointer = (name: string) =>
  `${rowsSentence(
    name
  )}Pick the role for its job: the Color system page in the Gamut docs, “Pick a role by its job”, or the component map in @skillsoft/gamut-codemods (dist/presets/color-roles/componentMap.js).`;
