import { Input } from '@skillsoft/gamut';

type Props = {
  size?: 'sm' | 'md';
};

export const Search = ({ size = 'sm', ...rest }: Props) => (
  /* prop-values: Input size is not a string literal, so it was not converted. Check its value by hand. Source: size is declared at line 7. */ <Input size={size} {...rest} />
);