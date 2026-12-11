import { nameOf } from '../../lib/module-strings';
import type { SpliceMigration } from '../../lib/types';

/*
  Report only. Warns at each import or re-export of a name the manifest's
  removedExports table lists, saying what to use instead. Nothing is
  rewritten: these exports have no drop-in replacement.
*/
export const removedExports: SpliceMigration = {
  name: 'removed-exports',
  kind: 'splice',
  description:
    'Report only. Warn at imports of exports that were removed without a drop-in replacement, as set in the preset manifest.',
  edits({ j, root, manifest, warn }) {
    for (const { package: pkg, names } of manifest.removedExports ?? []) {
      const check = (declaration: { source?: { value?: unknown } | null }) =>
        declaration.source?.value === pkg;
      const report = (node: unknown, name: string) => {
        if (!Object.prototype.hasOwnProperty.call(names, name)) return;
        warn(
          node as Parameters<typeof warn>[0],
          `${name} was removed from ${pkg}. ${names[name]}`
        );
      };

      root.find(j.ImportDeclaration).forEach((path) => {
        if (!check(path.node)) return;
        for (const spec of path.node.specifiers ?? []) {
          if (spec.type === 'ImportSpecifier') {
            report(spec, nameOf(spec.imported));
          }
        }
      });
      root.find(j.ExportNamedDeclaration).forEach((path) => {
        if (!check(path.node)) return;
        for (const spec of path.node.specifiers ?? []) {
          report(spec, nameOf(spec.local));
        }
      });
    }
    return [];
  },
};
