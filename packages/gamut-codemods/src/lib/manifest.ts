/*
  The shape of a preset's manifest: the data describing what changed. Most
  contributions should only add rows to a preset's manifest.ts plus a
  fixture; migrations read from here and never hardcode package or export
  names.
*/

export interface PackageRename {
  to: string;
}

export interface RemovedPackage {
  /* Old package names to depend on instead, in package.json. */
  expandTo: string[];
  /* Old package names to share as singletons in Module Federation config. */
  mfSharedAs: string[];
  note: string;
}

export interface MovedExport {
  from: string;
  to: string;
  names: string[];
  note: string;
  /* Checklist key (see the preset) to print when this rule moves anything. */
  checklist?: string;
}

export interface DeepImport {
  from: string;
  /* null when there's no public replacement; the migration warns instead. */
  to: string | null;
  /* Old imported name -> new exported name. Local bindings are kept. */
  renames?: Record<string, string>;
  /*
    When only some of the old module went public: the old names that work
    from `to` (after `renames`). A declaration importing anything else is
    left alone with a warning. manifest.test.ts fails if a row sends names
    to `to` that it doesn't export, so partial rows must list these.
  */
  onlyNames?: string[];
  /*
    Where `from` lives in this repo's src now, relative to the package's
    src dir, when it moved after the upstream release `from` names.
    manifest.test.ts reads it; `from` stays the path consumers import.
  */
  sourcePath?: string;
  note?: string;
}

export interface PropChange {
  /* The prop's new name, when the prop itself was renamed. */
  rename?: string;
  /*
    Old value -> new string value. Other values are left alone. Keys are
    the value as text, so a numeric literal is matched by `'1'` or `'-1'`,
    and comes out as a string literal (`zIndex={1}` -> `zIndex="foreground"`).
  */
  values?: Record<string, string>;
  /*
    Old value -> the text that replaces the whole attribute, or null to
    drop it. For a prop that changed shape: `shadow="outline"` -> `outline`.
  */
  replace?: Record<string, string | null>;
  /*
    The prop was removed: every use is dropped, and this explains it in
    the warning.
  */
  removed?: string;
  /*
    Warns when a numeric literal isn't in `values` or `replace`. Strings
    aren't checked, since new values (token names) are strings too.
  */
  otherNumbers?: string;
  // Appended to the warning for a value that isn't a literal.
  hint?: string;
  /*
    Identifiers whose member expressions are already on the new scale
    (`zIndexes.modal + 1`), so they don't warn.
  */
  trustedRoots?: string[];
  /*
    Old values (keyed like `values`) that warn with this text. A converted
    or dropped value still warns, because the result only approximates the
    old value. A number left in place warns with its note instead of
    `otherNumbers`.
  */
  notes?: Record<string, string>;
  /*
    With `replace`: the attribute text for a value that isn't a literal,
    given the expression's source (`shadow={kind}` -> `outline={kind ===
    'outline'}`). It always warns, so the result gets checked by hand.
  */
  dynamic?: (expression: string) => string;
  /*
    A lowest value the component enforces: a numeric literal at or below
    `value` acts like the default, so the attribute is dropped. It warns
    with `note` unless the number is in `quiet` (the old default, which
    meant the same thing).
  */
  floor?: { value: number; note: string; quiet?: string[] };
}

/*
  A value that moved inside an object literal (a column config, a submit
  config), where there is no JSX attribute to rewrite. The migration warns
  at each matching property in files that import `component`.
*/
export interface ObjectPropChange {
  component: string;
  /* The property name, e.g. `justify`. */
  prop: string;
  /* Old string value -> new string value. */
  values: Record<string, string>;
  /* Where the property lives, for the warning: "DataTable column". */
  where: string;
}

export interface ComponentPropChanges {
  /*
    The package whose components are matched. This is the NEW name, since
    these rules run on code that already imports @skillsoft/gamut.
  */
  package: string;
  /* Component export name -> prop name -> change. */
  components: Record<string, Record<string, PropChange>>;
  /*
    Prop name -> change, for every component imported from `package`. A
    prop in `components` wins over the same prop here.
  */
  anyComponent?: Record<string, PropChange>;
  /* Object-literal properties the codemod can only warn about. */
  objectProps?: ObjectPropChange[];
  // Numeric style-object values the codemod can only warn about.
  objectNumbers?: ObjectNumberChange[];
}

/*
  A numeric value in a style object (`css({ zIndex: 2 })`, a `styled()`
  object, a loose `{ 'z-index': 10 }`) whose scale moved. Nothing is
  rewritten: a token name only resolves through Gamut's css() and system
  props, and plain Emotion would emit it as invalid CSS. Checked in files
  that import from any package starting with `package`.
*/
export interface ObjectNumberChange {
  // Property names to match, e.g. `zIndex` and `z-index`.
  keys: string[];
  // Old number -> the token that took its place, for a specific hint.
  known: Record<string, string>;
  /*
    Builds the warning for one value. `token` is set when the number is
    in `known`.
  */
  note: (value: string, token?: string) => string;
}

/*
  Exports removed from a package with no drop-in replacement. The
  migration warns at each import of one; nothing is rewritten.
*/
export interface RemovedExports {
  // The NEW package name, like componentProps.
  package: string;
  // Export name -> what to use instead.
  names: Record<string, string>;
}

/*
  A theme scale whose keys moved: `theme.elevation['hover-shadow']` ->
  `theme.depth['low-hover']`. Matched on member access in files that
  import from one of `packages`, whatever the object is (`theme`,
  `props.theme`, `useTheme()`).
*/
export interface ThemeKeyChanges {
  /*
    Package prefixes, at least one of which the file has to import from:
    theme code often imports only `useTheme` from `@emotion/react`.
  */
  packages: string[];
  // The old scale's key on the theme, e.g. `elevation`.
  from: string;
  // The new scale's key, e.g. `depth`.
  to: string;
  /*
    Old key -> new key, or null when nothing replaces it. A key with a
    note still converts (or not, when null) but warns with the note.
  */
  keys: Record<string, { to: string | null; note?: string }>;
  // Warning for any other use of the old scale: destructuring, `themed()`, a dynamic key.
  note: string;
}

export interface Manifest {
  /* Old package -> new package. */
  packages: Record<string, PackageRename>;
  /* Prop renames and value changes on specific components, by name. */
  componentProps?: ComponentPropChanges;
  // Exports removed without a drop-in replacement, warned at each import.
  removedExports?: RemovedExports[];
  // Theme scales whose keys moved.
  themeKeys?: ThemeKeyChanges[];
  /* Packages with no replacement under the new name. */
  removedPackages: Record<string, RemovedPackage>;
  /* Version range written to package.json, keyed by NEW package name. */
  targetVersions: Record<string, string>;
  /*
    Newest release of each OLD package the new one is known to match,
    keyed by OLD name. A consumer already on something newer may use APIs
    the new package doesn't have yet; package-json warns.
  */
  sourceVersions: Record<string, string>;
  movedExports: MovedExport[];
  deepImports: DeepImport[];
  /* ESLint plugin prefix, for rule keys, `plugin:` extends, and comments. */
  eslintPlugin: { from: string; to: string };
}

/*
  Match a specifier against a package name, exact or with a subpath.
  '@codecademy/gamut' matches '@codecademy/gamut/Video' but not
  '@codecademy/gamut-styles'. Returns the subpath ('' or '/Video') or null.
*/
export const matchPackage = (specifier: string, pkg: string) => {
  if (specifier === pkg) return '';
  if (specifier.startsWith(`${pkg}/`)) return specifier.slice(pkg.length);
  return null;
};

/*
  The lowest x.y.z a package.json range allows, or null for anything that
  isn't a plain version, `^`/`~`/`>=` range, or `npm:` alias (`*`, URLs,
  `workspace:`). Prerelease tags are ignored.
*/
export const minVersion = (range: string) => {
  const match =
    /^(?:npm:(?:@[^/]+\/)?[^@]+@)?(?:\^|~|>=)?\s*v?(\d+)\.(\d+)\.(\d+)/.exec(
      range.trim()
    );
  return match ? match.slice(1, 4).map(Number) : null;
};

const parseVersion = (version: string) => version.split('.').map(Number);

/* True when `range` can't be satisfied by `version` or anything older. */
export const isNewerThan = (range: string, version: string) => {
  const min = minVersion(range);
  if (!min) return false;
  const max = parseVersion(version);
  for (let i = 0; i < 3; i += 1) {
    if (min[i] !== max[i]) return min[i] > max[i];
  }
  return false;
};

/* True when every version `range` allows is `version` or newer. */
export const isAtLeast = (range: string, version: string) => {
  const min = minVersion(range);
  if (!min) return false;
  const floor = parseVersion(version);
  for (let i = 0; i < 3; i += 1) {
    if (min[i] !== floor[i]) return min[i] > floor[i];
  }
  return true;
};

/* The new name for an old specifier, keeping any subpath. */
export const renameSpecifier = (manifest: Manifest, value: string) => {
  for (const [from, { to }] of Object.entries(manifest.packages)) {
    const subpath = matchPackage(value, from);
    if (subpath !== null) return to + subpath;
  }
  return null;
};

export const removedPackageFor = (manifest: Manifest, value: string) =>
  Object.keys(manifest.removedPackages).find(
    (pkg) => matchPackage(value, pkg) !== null
  );
