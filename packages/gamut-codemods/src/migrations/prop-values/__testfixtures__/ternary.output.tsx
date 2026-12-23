import { FillButton, TextButton } from '@skillsoft/gamut';

export const Ternary = ({ mobile, size }: { mobile: boolean; size: string }) => (
  <>
    <TextButton size={mobile ? 'sm' : 'md'}>Go</TextButton>
    /* prop-values: FillButton size has a branch that is not a string literal, so that branch was not converted. Check its value by hand. Source: size is declared at line 3. */ <FillButton size={mobile ? 'sm' : size}>Go</FillButton>
  </>
);
