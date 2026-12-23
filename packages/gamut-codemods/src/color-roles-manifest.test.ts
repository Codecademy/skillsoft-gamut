import { describe, expect, it } from 'vitest';

import { added } from './presets/color-roles/added';
import { aliases } from './presets/color-roles/aliases';
import { isAutomatic, manifest } from './presets/color-roles/manifest';
import { retired } from './presets/color-roles/retired';

/*
  The color-roles data is generated from design's map, so these guard the
  generator and any hand edit: a row the codemod applies must name exactly one
  real role, and no name can be both an alias and an old palette color.
*/
describe('color-roles manifest', () => {
  const rows = Object.entries(manifest.aliases);
  const roles = new Set(manifest.roles);

  it('has every alias design maps', () => {
    expect(Object.keys(aliases)).toHaveLength(41);
  });

  it('adds the retired names without replacing design’s rows', () => {
    const clash = Object.keys(retired).filter((n) => n in aliases);
    expect(clash).toEqual([]);
    expect(rows).toHaveLength(
      41 + Object.keys(retired).length + Object.keys(added).length
    );
  });

  it.each(rows.filter(([, a]) => isAutomatic(a)))(
    '%s names exactly one role',
    (_, alias) => {
      expect(alias.to).toHaveLength(1);
    }
  );

  it('only targets real roles', () => {
    const bad = rows.flatMap(([name, a]) =>
      a.to.filter((t) => !roles.has(t)).map((t) => `${name} → ${t}`)
    );
    expect(bad).toEqual([]);
  });

  /*
    Only the lxStudio palette colors that design maps may be both an alias and
    a palette name: they were palette entries, and the rows rename them.
  */
  it('keeps aliases and old palette names apart, but for the lxStudio colors', () => {
    const both = manifest.oldPalette.filter((n) => n in manifest.aliases);
    expect(both).toEqual(['lxStudioBgPrimary', 'lxStudioSuccess']);
  });
});
