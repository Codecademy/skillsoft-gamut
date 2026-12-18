import type { ColorAlias } from './manifest';

/*
  Old color names design's map doesn't list, because no Gamut component
  uses them: platform's code-editor colors. The color system has no editor
  roles, so they're retired rows: the codemod comments every use, and they
  show up in the leftovers report. Hand-written, like decisions.ts.
*/
const EDITOR_RULE =
  "Platform's code-editor color. The color system has no editor colors, so no role replaces it. Define the color in the app that draws the editor.";

const EDITOR_KEYS = [
  'attribute',
  'annotation',
  'atom',
  'basic',
  'comment',
  'constant',
  'decoration',
  'invalid',
  'key',
  'keyword',
  'number',
  'operator',
  'predefined',
  'property',
  'regexp',
  'string',
  'tag',
  'text',
  'value',
  'variable',
  'ui-background',
  'ui-text',
  'ui-indent-active',
  'ui-indent-inactive',
  'ui-line-number-active',
  'ui-line-number-inactive',
];

export const retired: Record<string, ColorAlias> = Object.fromEntries(
  EDITOR_KEYS.map((key) => [
    `editor-${key}`,
    { kind: 'retire', to: [], rule: EDITOR_RULE },
  ])
);
