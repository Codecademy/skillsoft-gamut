import keys from 'lodash/keys.js';
import pick from 'lodash/pick.js';

export const getStaticCss = (
  props: Record<string, any>,
  filteredKeys: string[]
) =>
  pick(
    props,
    keys(props).filter((key) => !filteredKeys.includes(key))
  );
