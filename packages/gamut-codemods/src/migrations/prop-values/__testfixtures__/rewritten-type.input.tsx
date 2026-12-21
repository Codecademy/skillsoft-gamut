import { Input } from '@skillsoft/gamut';

type Props = {
  size?: 'small' | 'base';
};

export const Search = ({ size = 'small', ...rest }: Props) => (
  <Input size={size} {...rest} />
);
