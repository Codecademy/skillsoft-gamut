import { Input } from '@skillsoft/gamut';

type LeftProps = { size?: 'small' | 'base' };

export const Left = ({ size = 'small' }: LeftProps) => <Input size={size} />;

export const Right = ({ size }: { size: string }) => <Input size={size} />;

export const Pair = () => {
  const Literal = ({ size = 'small' }: LeftProps) => <Input size={size} />;
  const Loose = ({ size }: { size: string }) => <Input size={size} />;
  return [Literal, Loose];
};
