import type { theme as GamutTheme, ZIndexType } from '@skillsoft/gamut-styles';
import {
  css,
  states,
  theme as gamutTheme,
  variant,
} from '@skillsoft/gamut-styles';
import type { StylesConfig } from 'react-select';

import {
  dismissSharedStyles,
  tagBaseStyles,
  tagLabelFontSize,
  tagLabelPadding,
} from '../../../../Tag/styles';
import { raisedShadow } from '../../../../utils/elevation';
import {
  formBaseComponentStyles,
  formBaseFieldStylesObject,
  formFieldDisabledStyles,
  formFieldPaddingStyles,
  InputSelectors,
} from '../../../styles';
import type { ControlState, OptionState } from '../types';
import type { BaseSelectComponentProps } from '../types/styles';

const selectDropdownStyles = css({
  ...formBaseFieldStylesObject,
  display: 'flex',
});

const selectFocusStyles = {
  color: 'action-primary',
  borderColor: 'currentColor',
  boxShadow: `inset 0 0 0 1px currentColor`,
} as const;

/* Later states win, so `activated` comes before focus and error. */
export const conditionalBorderStates = states({
  /* An edited field keeps its `border-default` outline. */
  activated: { borderColor: 'border-default' },
  isFocused: selectFocusStyles,
  /* Error is a 2px `text-error` outline at rest, like the field. */
  error: {
    color: 'text-error',
    borderColor: 'currentColor',
    boxShadow: `inset 0 0 0 1px currentColor`,
    [InputSelectors.HOVER]: {
      borderColor: 'currentColor',
    },
  },
  isDisabled: formFieldDisabledStyles,
});

const sizeVariants = variant({
  prop: 'size',
  defaultVariant: 'md',
  variants: {
    md: formFieldPaddingStyles,
    mdIsMultiSelected: { px: 8, py: 8 },
    sm: { minHeight: '2rem', px: 8, py: 0 },
  },
});

const dropdownBorderStates = states({
  error: { borderColorTop: 'text-error' },
});

const dropdownBorderStyles = (zIndex: ZIndexType = 'popover') =>
  css({
    ...formBaseComponentStyles,
    border: 1,
    borderColor: 'currentColor',
    position: 'absolute',
    marginTop: 0,
    borderRadius: 'none',
    zIndex,
  });

// react-select needs a raw z-index value, so we're resolving the value to ensure the CSS is correct.
const resolveZIndex = (
  value: ZIndexType,
  theme: typeof GamutTheme
): string | number => {
  const tokens = theme.zIndexes as unknown as Record<string, string>;
  return typeof value === 'string' && value in tokens ? tokens[value] : value;
};

/*
 * Options take veils. A focused selected option keeps its selected veil with
 * the hover veil over it, drawn as an inset shadow so the create option's
 * divider (a background image) still works.
 */
const getOptionBackground = (isSelected: boolean, isFocused: boolean) =>
  css({
    bg: isSelected
      ? 'state-selected'
      : isFocused
      ? 'state-hover'
      : 'transparent',
    ...(isSelected &&
      isFocused && {
        boxShadow: `inset 0 0 0 100vmax ${gamutTheme.colors['state-hover']}`,
      }),
  });

const textColor = css({
  color: 'text-default',
});

const placeholderColor = css({
  color: 'text-subtle',
});

export const getMemoizedStyles = (
  theme: typeof GamutTheme,
  zIndex?: ZIndexType
): StylesConfig<any, false> => {
  return {
    clearIndicator: (provided) => ({
      ...provided,
    }),
    container: (provided, state: BaseSelectComponentProps) => {
      const { inputWidth } = state.selectProps;
      return {
        ...provided,
        pointerEvents: 'visible',
        cursor: state.selectProps.isSearchable ? 'text' : 'pointer',
        width: inputWidth || '100%',
        minWidth: '7rem',
      };
    },
    control: (provided, state: ControlState) => {
      const { isMulti, size } = state.selectProps;
      const getSize = size ?? 'md';
      const getPadding =
        isMulti && state.hasValue && size !== 'sm'
          ? `mdIsMultiSelected`
          : getSize;

      return {
        ...selectDropdownStyles({ theme }),
        ...sizeVariants({ size: getPadding, theme }),
        ...conditionalBorderStates({
          isFocused: state.isFocused,
          isDisabled: state.isDisabled,
          error: state.selectProps.error,
          activated: state.selectProps.activated,
          theme,
        }),
      };
    },
    dropdownIndicator: () => ({
      color: 'currentColor',
      display: 'flex',
      padding: '0',
      pointerEvents: 'none',
    }),
    groupHeading: (provided) => ({
      ...provided,
      color: theme.colors['text-subtle'],
    }),
    input: (provided) => ({
      ...provided,
      ...textColor({ theme }),
      margin: '0',
      padding: '0',
    }),
    menu: (provided, state: BaseSelectComponentProps) => {
      const { dropdownWidth, menuAlignment } = state.selectProps;

      return {
        ...provided,
        ...dropdownBorderStyles(zIndex)({ theme }),
        ...dropdownBorderStates({ error: state.selectProps.error, theme }),
        /*
         * A floating menu: a `border-subtle` hairline backed by the raised
         * shadow.
         */
        borderColor: theme.colors['border-subtle'],
        ...raisedShadow({ theme }),
        ...(dropdownWidth
          ? {
              minWidth: dropdownWidth,
              width: dropdownWidth,
            }
          : {}),
        ...(menuAlignment === 'end'
          ? {
              insetInlineStart: 'auto',
              insetInlineEnd: 0,
            }
          : {}),
      };
    },
    menuPortal: (provided) => ({
      ...provided,
      // The menu is portaled to the body, so it stacks at the page root as a popover —
      // above sticky headers and modal content. A raw `zIndex` prop overrides as an escape hatch.
      zIndex: resolveZIndex(zIndex ?? 'popover', theme),
    }),
    menuList: (provided, state: BaseSelectComponentProps) => {
      const sizeInteger = state.selectProps.size === 'sm' ? 2 : 3;
      const maxHeight = `${
        (state.selectProps.shownOptionsLimit ?? 6) * sizeInteger
      }rem`;
      return {
        ...provided,
        maxHeight,
      };
    },
    multiValue: (provided, state) => ({
      ...provided,
      ...tagBaseStyles,
      backgroundColor: 'transparent',
      color: theme.colors['text-inverse'],
      cursor: state.isDisabled ? 'not-allowed' : 'pointer',
      height: '24px',
    }),
    multiValueLabel: (provided) => ({
      ...provided,
      backgroundColor: theme.colors['text-subtle'],
      borderEndEndRadius: 0,
      borderEndStartRadius: theme.borderRadii.md,
      borderStartEndRadius: 0,
      borderStartStartRadius: theme.borderRadii.md,
      color: theme.colors['text-inverse'],
      fontSize: tagLabelFontSize,
      height: '100%',
      padding: `0 ${tagLabelPadding}px`,
      paddingLeft: `${tagLabelPadding}px`, // default label has an explicit rule for padding left so we need this to override it
      paddingTop: '2px', // adding to shift the text down to vertically center it
    }),
    multiValueRemove: (provided, state) => ({
      ...provided,
      ...dismissSharedStyles,
      backgroundColor: theme.colors['text-subtle'],
      borderEndEndRadius: theme.borderRadii.md,
      borderEndStartRadius: 0,
      borderStartEndRadius: theme.borderRadii.md,
      borderStartStartRadius: 0,
      cursor: state.isDisabled ? 'not-allowed' : 'pointer',
      padding: 0, // default remove has padding left and right that we don't need
      pointerEvents: state.isDisabled ? 'none' : 'visible',
      ':hover': {
        backgroundColor: theme.colors['text-default'],
      },
    }),
    noOptionsMessage: (provided) => ({
      ...provided,
      color: theme.colors['text-subtle'],
    }),
    option: (provided, state: OptionState) => {
      const isNew = state.data?.__isNew__;
      const isSmall = state.selectProps.size === 'sm';
      return {
        ...getOptionBackground(state.isSelected, state.isFocused)({ theme }),
        alignItems: 'center',
        color: state.isDisabled
          ? theme.colors['action-disabled'] // pending design decision: action-disabled as disabled text
          : isNew
          ? theme.colors['action-primary']
          : theme.colors['text-default'],
        cursor: state.isDisabled ? 'not-allowed' : 'pointer',
        display: 'flex',
        padding: isSmall ? '3px 14px' : '11px 14px',
        ...(isNew && {
          // Gradient creates the 1px divider line at the top edge of the option background
          backgroundImage: `linear-gradient(${theme.colors['border-subtle']} 1px, transparent 1px)`,
          backgroundPosition: '0 0',
          backgroundRepeat: 'no-repeat',
          backgroundSize: '100% 1px',
          paddingTop: isSmall ? '11px' : '19px',
        }),
      };
    },
    placeholder: (provided) => ({
      ...provided,
      ...placeholderColor({ theme }),
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    }),
    singleValue: (provided) => ({
      ...provided,
      ...textColor({ theme }),
      alignItems: 'center',
      display: 'flex',
      marginLeft: 0,
    }),
    valueContainer: (provided) => ({
      ...provided,
      padding: 0,
    }),
  };
};
