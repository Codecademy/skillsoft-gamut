import { PopoverContainer } from '@skillsoft/gamut';

export const Menu = ({ isRtl }: { isRtl: boolean }) => {
  const alignment = isRtl ? 'bottom-right' : 'bottom-left';
  return <PopoverContainer alignment={alignment} />;
};
