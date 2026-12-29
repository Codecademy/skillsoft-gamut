import styled from '@emotion/styled';
import { theme, variant } from '@skillsoft/gamut-styles';
import type { StyleProps } from '@skillsoft/variance';
import type { HTMLAttributes } from 'react';
import type * as React from 'react';

import { typographyStyleVariants } from '../../Typography/variants';

const errorSpanVariants = variant({
  base: {
    left: 0,
    top: `calc(100% - ${theme.spacing[8]})`,
    color: 'text-error',
    display: 'inline-block',
    ...typographyStyleVariants['p-xsmall'],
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
