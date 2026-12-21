import type { PopoverContainerProps } from '@skillsoft/gamut';

export const Anchor = ({ side }: { side: 'left' | 'right' }) => {
  const alignment: PopoverContainerProps['alignment'] = /* prop-values: This template `top-${side}` builds old alignment values ('top-left', 'top-right'), so it was not converted. Check which ones it can produce, then update it by hand. */ `top-${side}`;
  return <div data-align={alignment} />;
};
