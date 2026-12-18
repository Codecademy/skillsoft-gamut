import styled from '@emotion/styled';
import {
  fontSmoothPixel,
  modeColorProps,
  styledOptions,
  system,
  transitionConcat,
} from '@skillsoft/gamut-styles';
import type { CSSObject, ThemeProps } from '@skillsoft/variance';
import { variance } from '@skillsoft/variance';

import { ButtonBase, InteractiveSelectors } from '../../ButtonBase/ButtonBase';
import type { ButtonBaseProps } from './types';

export const config = styledOptions<'button', 'size'>(['size']);

export const buttonProps = variance.compose(
  system.layout,
  system.positioning,
  system.space,
  system.border
);

export const templateVariants = <Variant extends string, Styles>(
  variants: readonly Variant[],
  template: (colors: Variant) => Styles
) => {
  const variantConfig = {} as Record<Variant, ReturnType<typeof template>>;
  variants.forEach((key: Variant) => {
    variantConfig[key] = template(key);
  });
  return system.variant({
    defaultVariant: variants[0],
    variants: variantConfig,
  });
};

export const buttonVariants = [
  'primary',
  'secondary',
  'danger',
  'interface',
] as const;

export const buttonStyles = system.css({
  position: 'relative',
  whiteSpace: 'nowrap',
  display: 'inline-flex',
  justifyContent: 'center',
  alignItems: 'center',
  border: 2,
  borderRadius: 'md',
  borderColor: 'transparent',
  transition: transitionConcat(
    ['border-color', 'color', 'background-color', 'box-shadow'],
    'fast',
    'ease-in'
  ),
  [InteractiveSelectors.DISABLED]: {
    cursor: 'not-allowed',
    userSelect: 'none',
  },
  [InteractiveSelectors.OUTLINE]: {
    content: '""',
    transition: transitionConcat(['opacity'], 'fast'),
    position: 'absolute',
    borderRadius: 'inherit',
    inset: 0,
    outline: '2px solid',
    outlineOffset: '5px',
    opacity: 0,
    zIndex: 0,
  },
  [InteractiveSelectors.OUTLINE_FOCUS_VISIBLE]: {
    opacity: 1,
  },
});

export const createButtonComponent = <P>(
  ...args: (<T extends ThemeProps>(props: T) => CSSObject)[]
) =>
  styled(ButtonBase)<ButtonBaseProps & P>(
    fontSmoothPixel,
    modeColorProps,
    buttonStyles,
    ...args,
    buttonProps
  );

export const iconSizeMapping = {
  md: 24,
  sm: 16,
  lg: 40,
};
