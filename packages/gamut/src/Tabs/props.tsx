import { system } from '@skillsoft/gamut-styles';
import type { StyleProps } from '@skillsoft/variance';
import { variance } from '@skillsoft/variance';

export interface TabElementStyleProps
  extends StyleProps<typeof tabElementBaseProps> {}

export const tabElementBaseProps = variance.compose(
  system.layout,
  system.positioning,
  system.space
);
