import styled from '@emotion/styled';
import { theme } from '@skillsoft/gamut-styles';
import type { StyleProps } from '@skillsoft/variance';
import type { ChangeEvent, TextareaHTMLAttributes } from 'react';
import { forwardRef, useState } from 'react';

import {
  conditionalStyles,
  conditionalStyleState,
  formFieldStyles,
} from '../styles';
import type { BaseInputProps } from '../types';

export type TextWrapperProps = TextareaHTMLAttributes<HTMLTextAreaElement> &
  BaseInputProps & {
    className?: string;
    value?: string;
    placeholder?: string;
  };

export interface TextAreaProps
  extends TextWrapperProps,
    StyleProps<typeof conditionalStyles> {}

const StyledTextArea = styled.textarea<TextAreaProps>`
  ${formFieldStyles}
  ${conditionalStyles}
  position: initial;
  border-radius: ${theme.borderRadii.md};
`;

export const TextArea = forwardRef<HTMLTextAreaElement, TextWrapperProps>(
  ({ error, className, id, ...rest }, ref) => {
    const [activated, setActivated] = useState(false);

    const changeHandler = (event: ChangeEvent<HTMLTextAreaElement>) => {
      rest?.onChange?.(event);
      setActivated(true);
    };

    return (
      <StyledTextArea
        {...rest}
        className={className}
        id={id || rest.htmlFor}
        ref={ref}
        variant={conditionalStyleState(Boolean(error), activated)}
        onChange={(event) => changeHandler(event)}
      />
    );
  }
);
