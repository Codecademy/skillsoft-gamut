import styled from '@emotion/styled';
import { theme, variant } from '@skillsoft/gamut-styles';
import type { StyleProps } from '@skillsoft/variance';
import type { HTMLAttributes } from 'react';
import type * as React from 'react';

const errorSpanVariants = variant({
  base: {
    left: 0,
    top: `calc(100% - ${theme.spacing[8]})`,
    color: 'text-error',
    display: 'inline-block',
    fontSize: 14,
    fontWeight: 'base',
    lineHeight: 'base',
  },
  defaultVariant: 'initial',
  variants: {
    initial: {
      position: 'initial',
    },
    absolute: {
      position: 'absolute',
    },
    inlineCentered: {
      position: 'initial',
      textAlign: 'center',
    },
  },
});

const ErrorSpan = styled.span(errorSpanVariants);

type FormErrorProps = StyleProps<typeof errorSpanVariants> &
  HTMLAttributes<HTMLSpanElement>;

export const FormError: React.FC<FormErrorProps> = (props) => {
  return <ErrorSpan {...props} />;
};
