import type { ASTPath, Collection, JSCodeshift } from 'jscodeshift';

import type { ThemeKeyChanges } from '../../lib/manifest';
import { isStringLiteral, nameOf } from '../../lib/module-strings';
import type { Edit, SpliceMigration, Warn } from '../../lib/types';

/*
  Moves reads of a theme scale whose keys changed, from the manifest's
  themeKeys table: `theme.elevation['hover-shadow']` becomes
  `theme.depth['low-hover']`. The object can be anything (`theme`,
  `props.theme`, `useTheme()`), and optional chaining is kept.

  Only a read with a literal key that the table maps is rewritten. A key
  the table maps to null, a dynamic key, destructuring the scale off the
  theme, `Theme['elevation']`, and a `themed('elevation.…')` path all warn
  instead. Uses that don't read a key only warn when the object looks like
  a theme (`theme`, `props.theme`, `useTheme()`), since plenty of
  non-theme objects have an `elevation` field.

  Idempotent: the new scale's key isn't the old one.
*/

interface MemberNode {
  type: string;
  object: MemberNode;
  property: {
    type: string;
    name?: string;
    value?: unknown;
    start: number;
    end: number;
  };
  computed?: boolean;
  optional?: boolean;
  start: number;
  end: number;
  loc?: { start: { line: number } } | null;
}

const isMember = (node: unknown): node is MemberNode => {
  const type = (node as { type?: string } | null)?.type;
  return type === 'MemberExpression' || type === 'OptionalMemberExpression';
};

// The property's name for `a.b` and `a['b']`, or undefined for `a[b]`.
const keyOf = (member: MemberNode) => {
  const { property, computed } = member;
  if (!computed) return nameOf(property) || undefined;
  return isStringLiteral(property) ? property.value : undefined;
};

const looksLikeTheme = (node: unknown): boolean => {
  const n = node as { type?: string; name?: string; callee?: unknown };
  if (n.type === 'Identifier') return /theme$/i.test(n.name ?? '');
  if (isMember(node)) return /theme$/i.test(keyOf(node) ?? '');
  return n.type === 'CallExpression' && nameOf(n.callee) === 'useTheme';
};

const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;

const accessor = (key: string, optional: boolean) => {
  if (IDENTIFIER.test(key)) return `${optional ? '?.' : '.'}${key}`;
  return `${optional ? '?.' : ''}['${key}']`;
};

/*
  Renames one accessor in place, touching only its own text, so grouping
  parentheses and optional chaining around it stay: `(theme as Theme)
  .elevation` and `(theme.elevation)['hover-shadow']` keep their parens.
  A computed key keeps its quote style. A dot key that can't stay a dot key
  (`.x` -> `['low-hover']`) replaces its `.` or `?.` too.
*/
const keyEdit = (member: MemberNode, key: string, source: string): Edit => {
  const { property, computed } = member;
  if (computed) {
    // `['rest-shadow']` -> `.low` when the brackets hold only the key.
    let open = property.start;
    while (open > 0 && /\s/.test(source[open - 1])) open -= 1;
    open -= 1;
    let close = property.end;
    while (close < source.length && /\s/.test(source[close])) close += 1;
    if (IDENTIFIER.test(key) && source[open] === '[' && source[close] === ']') {
      const optional = source.slice(open - 2, open) === '?.';
      return {
        start: optional ? open - 2 : open,
        end: close + 1,
        text: accessor(key, optional),
      };
    }
    const quote = source[property.start];
    return {
      start: property.start,
      end: property.end,
      text: `${quote}${key}${quote}`,
    };
  }
  if (IDENTIFIER.test(key)) {
    return { start: property.start, end: property.end, text: key };
  }
  let dot = property.start;
  while (dot > 0 && /\s/.test(source[dot - 1])) dot -= 1;
  dot -= 1; // the `.`
  const optional = source[dot - 1] === '?';
  return {
    start: optional ? dot - 1 : dot,
    end: property.end,
    text: accessor(key, optional),
  };
};

const importsFrom = (j: JSCodeshift, root: Collection, prefixes: string[]) =>
  root
    .find(j.ImportDeclaration)
    .some((path: ASTPath<any>) =>
      prefixes.some((prefix) =>
        String(path.node.source.value).startsWith(prefix)
      )
    );

const scaleEdits = (
  j: JSCodeshift,
  root: Collection,
  scale: ThemeKeyChanges,
  source: string,
  warn: Warn
): Edit[] => {
  const edits: Edit[] = [];
  const general = (node: Parameters<Warn>[0], what: string) =>
    warn(node, `${what} ${scale.note}`);

  const seen = new Set<unknown>();
  const visit = (path: ASTPath<any>) => {
    const member = path.node as MemberNode;
    if (seen.has(member) || keyOf(member) !== scale.from) return;
    seen.add(member);

    const parent = path.parent?.node as MemberNode | undefined;
    const readsKey = isMember(parent) && parent.object === member;
    const key = readsKey ? keyOf(parent) : undefined;

    if (!readsKey || key === undefined) {
      if (looksLikeTheme(member.object)) {
        general(member, `theme.${scale.from} was removed.`);
      }
      return;
    }
    if (!Object.prototype.hasOwnProperty.call(scale.keys, key)) {
      general(member, `theme.${scale.from}['${key}'] was removed.`);
      return;
    }

    const { to, note } = scale.keys[key];
    if (to === null) {
      warn(
        member,
        `theme.${scale.from}['${key}'] was removed, and nothing replaces it. ${
          note ?? scale.note
        }`
      );
      return;
    }
    if (note) {
      warn(
        member,
        `theme.${scale.from}['${key}'] is now theme.${scale.to}${accessor(
          to,
          false
        )}. ${note}`
      );
    }
    edits.push(keyEdit(member, scale.to, source), keyEdit(parent, to, source));
  };

  root.find(j.MemberExpression).forEach(visit);
  root.find(j.OptionalMemberExpression).forEach(visit);

  // `const { elevation } = useTheme()` and `({ theme: { elevation } }) => …`
  root.find(j.ObjectPattern).forEach((path) => {
    for (const prop of path.node.properties) {
      const { key } = prop as { key?: unknown };
      if (
        (prop.type === 'ObjectProperty' || prop.type === 'Property') &&
        nameOf(key) === scale.from
      ) {
        general(prop, `theme.${scale.from} was removed.`);
      }
    }
  });

  // `Theme['elevation']`
  root.find(j.TSIndexedAccessType).forEach((path) => {
    const index = path.node.indexType;
    if (
      index.type === 'TSLiteralType' &&
      isStringLiteral(index.literal) &&
      index.literal.value === scale.from
    ) {
      general(path.node, `The ${scale.from} theme type was removed.`);
    }
  });

  // `themed('elevation.hover-shadow')`
  root
    .find(j.CallExpression, { callee: { name: 'themed' } })
    .forEach((path) => {
      const [arg] = path.node.arguments;
      if (isStringLiteral(arg) && arg.value.startsWith(`${scale.from}.`)) {
        general(path.node, `themed('${arg.value}') reads a removed scale.`);
      }
    });

  return edits;
};

export const themeKeys: SpliceMigration = {
  name: 'theme-keys',
  kind: 'splice',
  description:
    'Move reads of a theme scale whose keys changed, as set in the preset manifest: theme.elevation becomes theme.depth.',
  edits({ j, root, source, manifest, warn }) {
    return (manifest.themeKeys ?? []).flatMap((scale) =>
      importsFrom(j, root, scale.packages)
        ? scaleEdits(j, root, scale, source, warn)
        : []
    );
  },
};
