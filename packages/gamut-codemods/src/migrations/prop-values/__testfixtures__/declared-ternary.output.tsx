import { PopoverContainer } from '@skillsoft/gamut';

export const Menu = ({ isRtl }: { isRtl: boolean }) => {
  const alignment = isRtl ? 'bottom-right' : 'bottom-left';
  return /* prop-values: PopoverContainer alignment is not a string literal, so it was not converted. Check its value by hand. Source: alignment is declared at line 4 with old values 'bottom-right', 'bottom-left'. */ <PopoverContainer alignment={alignment} />;
};