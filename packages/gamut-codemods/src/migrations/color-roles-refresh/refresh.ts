import type { Edit } from '../../lib/types';
import { pointer } from '../../presets/color-roles/componentRows';

/*
  Warnings from an earlier run named design's component map, a file a
  consumer doesn't have. A marker an earlier run left still says so: this
  rewrites that sentence in place, to the pointer this run writes, so a rerun
  updates the comments already in the code. The name is the one the marker
  opens with.
*/
/* The sentence an earlier run wrote; also what `mentions` looks for. */
export const LEGACY_PHRASE = /design['’]s component map/;

const LEGACY =
  /(\/\* color-roles: '([^']+)'(?:(?!\*\/)[\s\S])*?)(Pick the role from design['’]s component map(?: \(@skillsoft\/gamut-system src\/migration\.ts, COMPONENTS\)\.|, then delete this comment\.))/g;

export const refreshEdits = (source: string): Edit[] =>
  [...source.matchAll(LEGACY)].map((m) => {
    const [whole, head, name, legacy] = m;
    const text = legacy.endsWith('this comment.')
      ? `${pointer(name)} Then delete this comment.`
      : pointer(name);
    return {
      start: m.index! + head.length,
      end: m.index! + whole.length,
      text,
    };
  });
