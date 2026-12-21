import { FillButton } from '@skillsoft/gamut';

type Props = {
  size?: 'small' | 'normal' | 'large';
  defaultPosition?: PopoverContainerProps['alignment'];
};

export const Dropdown = ({ size, defaultPosition = 'bottom-right' }: Props) => {
  const buttonStyleProps = { size };
  const side: 'left' | 'right' = 'left';
  const alignment = `top-${side}`;
  return <FillButton {...buttonStyleProps}>{alignment}{defaultPosition}</FillButton>;
};
