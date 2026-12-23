import type { PopoverContainerProps } from '@skillsoft/gamut';

export const Anchor = ({ side }: { side: 'left' | 'right' }) => {
  const alignment: PopoverContainerProps['alignment'] = `top-${side}`;
  return <div data-align={alignment} />;
};
