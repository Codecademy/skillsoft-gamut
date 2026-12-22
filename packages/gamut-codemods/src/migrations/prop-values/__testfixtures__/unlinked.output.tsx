import { FillButton } from '@skillsoft/gamut';

type Props = {
  /* prop-values: size is typed with old values ('small', 'normal', 'large'), and it reaches a Gamut component through a spread, so it was not converted. Change the type by hand. */ size?: 'small' | 'normal' | 'large';
  defaultPosition?: PopoverContainerProps['alignment'];
};

export const Dropdown = ({ size, defaultPosition = 'bottom-end' }: Props) => {
  const buttonStyleProps = { size };
  const side: 'left' | 'right' = 'left';
  const alignment = /* prop-values: This template `top-${side}` builds old alignment values ('top-left', 'top-right'), so it was not converted. Check which ones it can produce, then update it by hand. */ `top-${side}`;
  return /* prop-values: <FillButton> takes its props through a spread, and the spread's size is typed with old values. Check this element by hand. */ <FillButton {...buttonStyleProps}>{alignment}{defaultPosition}</FillButton>;
};
