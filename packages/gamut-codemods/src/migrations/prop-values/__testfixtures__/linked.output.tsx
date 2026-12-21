import { FillButton } from '@skillsoft/gamut';

type Props = { size?: 'sm' | 'md' };

export const Thing = ({ size = 'md' }: Props) => (
  /* prop-values: FillButton size is not a string literal, so it was not converted. Check its value by hand. Source: size is declared at line 5. */ <FillButton size={size}>Go</FillButton>
);
