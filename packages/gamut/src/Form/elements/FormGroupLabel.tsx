import styled from '@emotion/styled';
import { states, variant } from '@skillsoft/gamut-styles';
import type { StyleProps } from '@skillsoft/variance';
import type { HTMLAttributes } from 'react';
import type * as React from 'react';

import { FlexBox } from '../../Box';
import { InfoTip } from '../../Tips/InfoTip';
import type { InfoTipSubComponentProps } from '../../Tips/InfoTip/type-utils';
import { useInfotipProps } from '../../Tips/InfoTip/type-utils';
import { Text } from '../../Typography/Text';
import { typographyStyleVariants } from '../../Typography/variants';
import { formBaseStyles, formFieldTextDisabledStyles } from '../styles';
import type { BaseInputProps } from '../types';

const labelSizeVariants = variant({
  defaultVariant: 'sm',
  prop: 'size',
  base: { display: 'block', ...formBaseStyles },
  variants: {
    sm: {
      lineHeight: 'base',
    },
    lg: typographyStyleVariants['title-xs'],
  },
});

const labelStates = states({
  disabled: formFieldTextDisabledStyles,
});

export interface LabelVariants
  extends StyleProps<typeof labelSizeVariants>,
    StyleProps<typeof labelStates> {}

export type FormGroupLabelProps = HTMLAttributes<HTMLDivElement> &
  HTMLAttributes<HTMLLabelElement> &
  LabelVariants &
  Pick<BaseInputProps, 'htmlFor' | 'required'> & {
    /**
     * InfoTip to display next to the field label. The InfoTip button is
     * automatically labelled by the field label. To override this behavior,
     * provide `ariaLabel` or `ariaLabelledby`.
     */
    infotip?: InfoTipSubComponentProps;
    size?: 'sm' | 'lg';
    /**
     * Solo fields should always be required and have no optional/required text
     */
    isSoloField?: boolean;
  };

const Label = styled.label<FormGroupLabelProps>(labelSizeVariants, labelStates);

export const FormGroupLabel: React.FC<FormGroupLabelProps> = ({
  children,
  className,
  disabled,
  htmlFor,
  infotip,
  isSoloField,
  required,
  size,
  ...rest
}) => {
  const { infotipProps, labelId, shouldLabelInfoTip } =
    useInfotipProps(infotip);

  return (
    <FlexBox justifyContent="space-between" mb={4}>
      <Label
        {...rest}
        as={htmlFor ? 'label' : 'div'}
        className={className}
        disabled={disabled}
        htmlFor={htmlFor}
        id={infotip && shouldLabelInfoTip ? labelId : undefined}
        size={size}
      >
        {children}
        {!isSoloField &&
          (required ? (
            <Text aria-hidden as="span">
              *
            </Text>
          ) : (
            '\u00A0(optional)'
          ))}
      </Label>
      {infotipProps && <InfoTip {...infotipProps} />}
    </FlexBox>
  );
};
