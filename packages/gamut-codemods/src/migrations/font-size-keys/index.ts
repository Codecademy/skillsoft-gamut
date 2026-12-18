import type {
  ASTPath,
  Collection,
  JSCodeshift,
  JSXOpeningElement,
} from 'jscodeshift';

import { nameOf } from '../../lib/module-strings';
import type { Edit, SpliceMigration, Warn } from '../../lib/types';

/*
  The font-size scale is keyed by px, and some keys were renumbered: 22 is now
  24, 26 is 28, 44 is 46 and 64 is 62 (see the manifest's fontSizeKeys). A
  `fontSize` prop on a Gamut component holds one of those keys, so it has to
  move with the scale. Only JSX attributes on components imported from the
  package are rewritten, so a local component with a fontSize prop is left
  alone. Numbers inside a responsive object (`{ lg: 26 }`) or array
  (`[14, 26]`) are rewritten too, and a ternary's branches.

  Anything else that carries one of the old keys (an object style such as
  `fontSize: 22`, or a `theme.fontSize[22]` lookup) has no component to tell
  it apart, so it warns and is left as it is.
*/

const hasOwn = (object: object, key: string) =>
  Object.prototype.hasOwnProperty.call(object, key);

interface NumericNode {
  type: string;
  value?: unknown;
  start?: number | null;
  end?: number | null;
}

const isNumeric = (
  node: unknown
): node is NumericNode & {
  start: number;
  end: number;
  value: number;
} => {
  const n = node as NumericNode | null | undefined;
  return (
    !!n &&
    (n.type === 'NumericLiteral' || n.type === 'Literal') &&
    typeof n.value === 'number' &&
    typeof n.start === 'number' &&
    typeof n.end === 'number'
  );
};

/* The package's components and their local names in this file. */
const gamutLocals = (root: Collection, j: JSCodeshift, pkg: string) => {
  const locals = new Set<string>();
  root.find(j.ImportDeclaration, { source: { value: pkg } }).forEach((path) => {
    for (const spec of path.node.specifiers ?? []) {
      locals.add(nameOf(spec.local));
    }
  });
  return locals;
};

const keyEdit = (
  node: { start: number; end: number; value: number },
  keys: Record<string, number>
): Edit | undefined => {
  if (!hasOwn(keys, String(node.value))) return undefined;
  return {
    start: node.start,
    end: node.end,
    text: String(keys[String(node.value)]),
  };
};

export const fontSizeKeys: SpliceMigration = {
  kind: 'splice',
  name: 'font-size-keys',
  description:
    'Renumbers fontSize props on Gamut components whose scale keys changed (22 → 24, 26 → 28, 44 → 46, 64 → 62).',
  edits({ j, root, manifest, warn }) {
    const keys = manifest.fontSizeKeys;
    if (!keys || Object.keys(keys).length === 0) return [];
    const pkg = manifest.componentProps?.package ?? '@skillsoft/gamut';
    const locals = gamutLocals(root, j, pkg);
    const edits: Edit[] = [];

    root
      .find(j.JSXOpeningElement)
      .forEach((path: ASTPath<JSXOpeningElement>) => {
        const name = path.node.name as { type: string; name?: string };
        if (name.type !== 'JSXIdentifier' || !locals.has(name.name ?? ''))
          return;
        for (const attr of path.node.attributes ?? []) {
          if (attr.type !== 'JSXAttribute') continue;
          const jsxAttr = attr;
          if (nameOf(jsxAttr.name) !== 'fontSize') continue;
          if (jsxAttr.value?.type !== 'JSXExpressionContainer') continue;
          const expr = jsxAttr.value.expression as unknown as {
            type: string;
            properties?: { value?: unknown }[];
            elements?: unknown[];
            consequent?: unknown;
            alternate?: unknown;
          };
          const candidates: unknown[] = [];
          if (expr.type === 'ObjectExpression') {
            for (const prop of expr.properties ?? [])
              candidates.push(prop.value);
          } else if (expr.type === 'ArrayExpression') {
            candidates.push(...(expr.elements ?? []));
          } else if (expr.type === 'ConditionalExpression') {
            candidates.push(expr.consequent, expr.alternate);
          } else {
            candidates.push(expr);
          }
          for (const candidate of candidates) {
            if (isNumeric(candidate)) {
              const edit = keyEdit(candidate, keys);
              if (edit) edits.push(edit);
            }
          }
        }
      });

    /* Object styles and theme lookups can't be tied to a component: warn. */
    const warnKeyed = (node: unknown, key: string) =>
      warn(
        node as Parameters<Warn>[0],
        `fontSize ${key} was renumbered (${Object.entries(keys)
          .map(([from, to]) => `${from} → ${to}`)
          .join(
            ', '
          )}). It is not a JSX prop on a Gamut component, so it was not changed. Check it by hand.`
      );
    root
      .find(j.ObjectProperty, { key: { name: 'fontSize' } })
      .forEach((path) => {
        if (
          isNumeric(path.node.value) &&
          hasOwn(keys, String(path.node.value.value))
        ) {
          warnKeyed(path.node, String(path.node.value.value));
        }
      });
    root.find(j.MemberExpression).forEach((path) => {
      const { object, property, computed } = path.node as unknown as {
        object: { type: string; property?: { name?: string } };
        property: NumericNode;
        computed?: boolean;
      };
      if (
        computed &&
        object.type === 'MemberExpression' &&
        object.property?.name === 'fontSize' &&
        isNumeric(property) &&
        hasOwn(keys, String(property.value))
      ) {
        warnKeyed(path.node, String(property.value));
      }
    });

    return edits;
  },
};
