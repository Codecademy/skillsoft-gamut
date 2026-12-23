import { Input } from '@skillsoft/gamut';

type Props = {
  size?: 'sm' | 'md';
};

export const Search = ({ size = 'sm', ...rest }: Props) => (
  <Input size={size} {...rest} />
);