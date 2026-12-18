import type { Collection, JSCodeshift } from 'jscodeshift';

/*
  Where a color name sits decides whether Gamut reads it. `bg="navy"` on a
  Gamut Box is a Gamut color; `color="white"` on an <svg>, MUI's
  `<Button color="primary">` or `style={{ color: 'red' }}` are CSS or another
  library's values, and rewriting them to a role breaks them.

  - gamut: a component imported from a Gamut package (any subpath), or a
    local `styled(…)` built on one; a call to a Gamut helper (css, variant,
    states, …). Color names are rewritten.
  - local: a component from a relative import or defined in the file, which
    may pass the prop on to Gamut; an object that isn't an argument or a
    prop at all. Gamut-only keys (`bg`, `textColor`, …) are rewritten, since
    nothing else reads them. `color` and `borderColor` are CSS names too, so
    those only warn.
  - other: an HTML or SVG element, a third-party component or call. Left
    alone.
*/

export const GAMUT_MODULE =
  /^@(?:skillsoft|codecademy)\/(?:gamut(?:-[\w-]+)?|variance)(?:\/.*)?$/;

/* Keys only Gamut reads. The rest of colorProps are CSS properties too. */
export const GAMUT_ONLY_KEYS = new Set([
  'bg',
  'textColor',
  'borderColorX',
  'borderColorY',
  'borderColorLeft',
  'borderColorRight',
  'borderColorTop',
  'borderColorBottom',
]);

export type Owner =
  /* `component` is the name Gamut exports it under. */
  { kind: 'gamut'; component: string } | { kind: 'local' } | { kind: 'other' };

/* Babel AST nodes, loosely. */
interface Node {
  type: string;
  start: number;
  end: number;
  [key: string]: any;
}

/* The scope a name is used in: `lookup` gives the scope that declares it. */
type Scope = { lookup(name: string): { isGlobal?: boolean } | null } | null;

interface Path {
  node: unknown;
  parent?: Path | null;
  scope?: Scope;
}

/* A name declared in a function or block here, not at the top of the file. */
const shadowed = (scope: Scope | undefined, name: string) => {
  const declared = scope?.lookup(name);
  return !!declared && !declared.isGlobal;
};

const isRelative = (source: string) => /^(\.|\/|~\/|@\/)/.test(source);

const LOCAL: Owner = { kind: 'local' };
const OTHER: Owner = { kind: 'other' };

export const owners = (j: JSCodeshift, root: Collection) => {
  /* Local name → where it's imported from and under what name. */
  const imports = new Map<string, { source: string; imported: string }>();
  root.find(j.ImportDeclaration).forEach((p) => {
    const decl = p.node as unknown as Node;
    const source: string = decl.source.value;
    for (const spec of decl.specifiers ?? []) {
      const local: string | undefined = spec.local?.name;
      if (!local) continue;
      const imported =
        spec.type === 'ImportSpecifier'
          ? spec.imported?.name ?? spec.imported?.value
          : spec.type === 'ImportDefaultSpecifier'
          ? 'default'
          : '*';
      imports.set(local, { source, imported });
    }
  });

  /*
    `const X = styled(Y)…`: X is whatever Y is. Covers `styled(Y)(…)`,
    styled(Y)`…`, `styled(Y).attrs(…)`, `styled(Y, opts)`.
  */
  const styledBase = (e: Node | null | undefined): Node | null => {
    if (!e) return null;
    switch (e.type) {
      case 'CallExpression':
        if (e.callee?.type === 'Identifier' && e.callee.name === 'styled') {
          return e.arguments?.[0] ?? null;
        }
        return styledBase(e.callee);
      case 'TaggedTemplateExpression':
        return styledBase(e.tag);
      case 'MemberExpression':
        /* `styled.div` */
        if (e.object?.type === 'Identifier' && e.object.name === 'styled') {
          return { type: 'StringLiteral', value: 'div', start: 0, end: 0 };
        }
        return styledBase(e.object);
      case 'TSAsExpression':
      case 'TSInstantiationExpression':
        return styledBase(e.expression);
      default:
        return null;
    }
  };
  const declared = new Map<string, Node | null>();
  root.find(j.VariableDeclarator).forEach((p) => {
    const { id, init } = p.node as unknown as Node;
    if (id?.type === 'Identifier') declared.set(id.name, styledBase(init));
  });
  root.find(j.FunctionDeclaration).forEach((p) => {
    const { id } = p.node as unknown as Node;
    if (id?.type === 'Identifier') declared.set(id.name, null);
  });
  root.find(j.ClassDeclaration).forEach((p) => {
    const { id } = p.node as unknown as Node;
    if (id?.type === 'Identifier') declared.set(id.name, null);
  });

  /* In JSX a lowercase name is an HTML or SVG element. */
  const byName = (
    name: string,
    depth = 0,
    jsx = false,
    scope?: Scope
  ): Owner => {
    if (jsx && /^[a-z]/.test(name)) return OTHER;
    /* A local binding of this name hides any import of it. */
    if (shadowed(scope, name)) return LOCAL;
    const imp = imports.get(name);
    if (imp) {
      if (GAMUT_MODULE.test(imp.source)) {
        return { kind: 'gamut', component: imp.imported };
      }
      return isRelative(imp.source) ? LOCAL : OTHER;
    }
    const base = declared.get(name);
    if (base && depth < 10) return byExpr(base, depth + 1, true);
    return LOCAL;
  };

  const byExpr = (e: Node, depth = 0, jsx = false, scope?: Scope): Owner => {
    switch (e.type) {
      case 'Identifier':
        return byName(e.name, depth, jsx, scope);
      case 'JSXIdentifier':
        return byName(e.name, depth, true, scope);
      case 'StringLiteral':
      case 'Literal':
        return OTHER;
      case 'MemberExpression':
      case 'JSXMemberExpression': {
        /* `Gamut.Box` off a namespace import, or `GridForm.Field`. */
        const object = byExpr(e.object, depth, jsx, scope);
        if (object.kind !== 'gamut') return object;
        const imp =
          e.object.type === 'Identifier' || e.object.type === 'JSXIdentifier'
            ? imports.get(e.object.name)
            : undefined;
        return imp?.imported === '*'
          ? { kind: 'gamut', component: e.property?.name }
          : object;
      }
      default:
        return LOCAL;
    }
  };

  /* The owner of a JSX element, from its opening element's path. */
  const ofElement = (opening: Path): Owner =>
    byExpr((opening.node as Node).name, 0, true, opening.scope);

  /* Props whose objects are raw CSS, whatever the component. */
  const CSS_PROPS = new Set(['style', 'css', 'sx']);

  /*
    The owner of an object literal: the call it's an argument of, or the
    JSX element it's a prop of, whichever is nearest. A `style`, `css` or
    `sx` prop is raw CSS on any component. Neither means it's a
    free-standing object (a const, a return value), which is local.
  */
  const ofObject = (path: Path): Owner => {
    let child = path.node as Node;
    let { parent } = path;
    while (parent) {
      const n = parent.node as Node;
      if (
        (n.type === 'CallExpression' || n.type === 'OptionalCallExpression') &&
        n.callee !== child
      ) {
        return byExpr(n.callee, 0, false, parent.scope);
      }
      if (n.type === 'JSXAttribute') {
        if (CSS_PROPS.has(n.name?.name)) return OTHER;
        const opening = parent.parent;
        return opening && (opening.node as Node).type === 'JSXOpeningElement'
          ? ofElement(opening)
          : OTHER;
      }
      if (n.type === 'TaggedTemplateExpression') return OTHER;
      child = n;
      ({ parent } = parent);
    }
    return LOCAL;
  };

  return { ofElement, ofObject };
};
