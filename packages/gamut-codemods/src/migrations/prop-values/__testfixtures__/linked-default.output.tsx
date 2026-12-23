import { FillButton } from '@skillsoft/gamut';

type Props = { size?: FillButtonProps['size'] };

export const Thing = ({ size = 'md' }: Props) => <FillButton size={size}>Go</FillButton>;