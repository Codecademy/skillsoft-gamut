import { Input } from '@skillsoft/gamut';

type LeftProps = { size?: 'sm' | 'md' };

export const Left = ({ size = 'sm' }: LeftProps) => <Input size={size} />;

export const Right = ({ size }: { size: string }) => /* prop-values: Input size is not a string literal, so it was not converted. Check its value by hand. Source: size is declared at line 7. */ <Input size={size} />;

export const Pair = () => {
  const Literal = ({ size = 'sm' }: LeftProps) => <Input size={size} />;
  const Loose = ({ size }: { size: string }) => /* prop-values: Input size is not a string literal, so it was not converted. Check its value by hand. Source: size is declared at line 11. */ <Input size={size} />;
  return [Literal, Loose];
};