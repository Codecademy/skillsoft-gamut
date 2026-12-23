import { FillButton } from '@skillsoft/gamut';

type Props = { size?: FillButtonProps['size'] };

export const Thing = ({ size = 'normal' }: Props) => <FillButton size={size}>Go</FillButton>;
