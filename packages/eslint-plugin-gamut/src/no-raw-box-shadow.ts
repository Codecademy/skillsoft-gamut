import type { TSESTree } from '@typescript-eslint/utils';
import { AST_NODE_TYPES } from '@typescript-eslint/utils';

import { createRule } from './createRule';

const DEPTHS = ['low', 'low-hover', 'low-pressed', 'medium', 'high'];

const KEYWORDS = [
  'none',
  'inherit',
  'initial',
  'unset',
  'revert',
  'revert-layer',
];

const ALLOWED = new Set([...DEPTHS, ...KEYWORDS]);

// Stands in for a template literal's `${…}` while its static text is parsed.
const EXPRESSION = '\u0000';

const isBoxShadowKey = (key: TSESTree.Node): boolean =>
  (key.type === AST_NODE_TYPES.Identifier && key.name === 'boxShadow') ||
  (key.type === AST_NODE_TYPES.Literal &&
    (key.value === 'boxShadow' || key.value === 'box-shadow'));

/**
 * Splits `value` wherever `isSeparator` matches outside parentheses, so the
 * commas and spaces inside a color function like `rgb(0 0 0 / 50%)` stay
 * with it. Empty pieces are dropped.
 */
const splitTopLevel = (
  value: string,
  isSeparator: (char: string) => boolean
): string[] => {
  const pieces: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < value.length; i += 1) {
    const char = value[i];
    if (char === '(') depth += 1;
    else if (char === ')') depth -= 1;
    else if (depth === 0 && isSeparator(char)) {
      pieces.push(value.slice(start, i));
      start = i + 1;
    }
  }
  pieces.push(value.slice(start));
  return pieces.filter((piece) => piece.trim() !== '');
};

// A shadow list's layers, split on its top-level commas.
const splitLayers = (value: string): string[] =>
  splitTopLevel(value, (char) => char === ',');

// A layer's parts, split on its top-level whitespace.
const splitParts = (layer: string): string[] =>
  splitTopLevel(layer, (char) => /\s/.test(char));

const isZeroLength = (token: string): boolean =>
  /^[-+]?0+(\.0+)?[a-z%]*$/.test(token);

const isLength = (token: string): boolean =>
  /^[-+]?\d*\.?\d+[a-z%]*$/.test(token);

/**
 * True for a `${…}` with a sign or unit, like `-${offset}px`: a length whose
 * value can't be read. A bare `${…}` is read as a color, and a function
 * around one, like `color-mix(…)`, is a color too.
 */
const isExpressionLength = (token: string): boolean =>
  token !== EXPRESSION &&
  token.replace(/^[-+]/, '').replace(/[a-z%]+$/, '') === EXPRESSION;

/**
 * True for a ring: a layer with no offset and no blur, only spread, like a
 * focus ring or a border drawn as `0 0 0 1px currentColor`. Rings draw an
 * edge, not depth, so they're out of this rule's scope. A length that comes
 * from an expression can't be read, so it doesn't count as a ring.
 */
const isRing = (layer: string): boolean => {
  const lengths = splitParts(layer)
    .filter((token) => token !== 'inset')
    .filter((token) => isLength(token) || isExpressionLength(token));
  if (lengths.length !== 4 || lengths.some((token) => !isLength(token))) {
    return false;
  }
  return lengths.slice(0, 3).every(isZeroLength);
};

const isRawShadow = (value: string): boolean => {
  const trimmed = value.trim();
  if (ALLOWED.has(trimmed)) return false;
  // Only expressions, like `${theme.depth.low}`: nothing to read.
  if (trimmed.split(EXPRESSION).every((part) => /^[\s,]*$/.test(part))) {
    return false;
  }
  // A custom property holds a whole shadow the rule can't read, like `var(--focus-shadow)`.
  const layers = splitLayers(trimmed);
  if (layers.every((layer) => /^var\(.*\)$/.test(layer.trim()))) return false;
  return !layers.every(isRing);
};

/**
 * The text of a string or template literal, with each `${…}` replaced by a
 * placeholder, or `null` for any other expression.
 */
const staticText = (node: TSESTree.Node | null | undefined): string | null => {
  if (!node) return null;
  if (node.type === AST_NODE_TYPES.Literal && typeof node.value === 'string') {
    return node.value;
  }
  if (node.type === AST_NODE_TYPES.TemplateLiteral) {
    return node.quasis.map((quasi) => quasi.value.cooked).join(EXPRESSION);
  }
  return null;
};

export default createRule({
  create(context) {
    const check = (node: TSESTree.Node | null | undefined) => {
      const text = staticText(node);
      if (node && text !== null && isRawShadow(text)) {
        context.report({ messageId: 'noRawBoxShadow', node });
      }
    };

    return {
      // Style objects: `{ boxShadow: '0 2px 4px black' }` / `{ 'box-shadow': … }`
      Property(node) {
        if (isBoxShadowKey(node.key)) check(node.value);
      },
      // JSX props: `<Box boxShadow="0 2px 4px black" />`
      JSXAttribute(node) {
        if (
          node.name.type !== AST_NODE_TYPES.JSXIdentifier ||
          node.name.name !== 'boxShadow'
        ) {
          return;
        }
        if (node.value?.type === AST_NODE_TYPES.JSXExpressionContainer) {
          check(node.value.expression as TSESTree.Node);
        } else {
          check(node.value);
        }
      },
    };
  },
  defaultOptions: [],
  meta: {
    docs: {
      description:
        'Discourage raw box-shadow values and encourage depth names from the `depth` scale, such as `boxShadow="medium"`.',
    },
    messages: {
      noRawBoxShadow:
        'Use a depth name from the `depth` scale (`low`, `low-hover`, `low-pressed`, `medium` or `high`, e.g. `boxShadow="medium"`) instead of a raw box-shadow. Rings with only spread, like `0 0 0 1px`, are allowed. For a deliberate one-off shadow, disable this rule inline with a justifying comment.',
    },
    type: 'suggestion',
    schema: [],
  },
  name: 'no-raw-box-shadow',
});
