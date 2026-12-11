import type { HTMLAttributes, InputHTMLAttributes } from 'react';
import { cloneElement } from 'react';
import * as React from 'react';

import type { BaseInputProps } from '../../types';

export type RadioGroupProps = Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> &
  Pick<InputHTMLAttributes<HTMLInputElement>, 'onChange'> &
  Pick<BaseInputProps, 'name' | 'disabled'> & {
    /**
     * @remarks This is meant to be `Radio`s.
     */
    children: any[];
    htmlForPrefix?: string;
    selected?: string;
  };

export const RadioGroup: React.FC<RadioGroupProps> = ({
  children,
  disabled,
  onChange,
  htmlForPrefix,
  name,
  ...rest
}) => (
  <div {...rest}>
    {React.Children.map(children, (child, index) =>
      cloneElement(child, {
        disabled: child.props.disabled ?? disabled,
        onChange,
        htmlFor: `${htmlForPrefix}-${index}`,
        name,
      })
    )}
  </div>
);
