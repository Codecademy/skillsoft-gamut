import { tipCenterAlignmentOptions } from './tipOptions';

type CloseButtonPropKey =
  | 'hidden'
  | 'ref'
  | 'tip'
  | 'tipAlignment'
  | 'disabled';

export const closeButtonPropsArgTypes = ({
  defaultTipText,
  defaultTipAlignment,
  omit = [],
}: {
  defaultTipText: string;
  defaultTipAlignment: (typeof tipCenterAlignmentOptions)[number];
  omit?: CloseButtonPropKey[];
}) => {
  const argTypes = {
    'closeButtonProps.hidden': {
      control: 'boolean',
      table: {
        type: { summary: 'boolean' },
      },
      description:
        'Whether to hide the default close button and pass your own through children to close the overlay',
    },
    'closeButtonProps.ref': {
      control: false,
      table: {
        type: { summary: 'React.Ref<HTMLButtonElement>' },
      },
      description:
        'An optional ref to be passed to the close button for programmatic access',
    },
    'closeButtonProps.tip': {
      control: 'text',
      description: 'The close button tooltip text',
      table: {
        type: { summary: 'string' },
        defaultValue: { summary: defaultTipText },
      },
    },
    'closeButtonProps.tipAlignment': {
      control: 'radio',
      options: tipCenterAlignmentOptions,
      description: 'The alignment of the tooltip',
      table: {
        type: {
          summary: tipCenterAlignmentOptions.join(' | '),
        },
        defaultValue: { summary: defaultTipAlignment },
      },
    },
    'closeButtonProps.disabled': {
      control: 'boolean',
      table: {
        type: { summary: 'boolean' },
      },
      description: 'Whether to disable the default close button',
    },
  } as const;

  return {
    closeButtonProps: {
      table: {
        disable: true, // Disable the closeButtonProps property from the storybook table in favor of the nested args
      },
    },
    ...Object.fromEntries(
      Object.entries(argTypes).filter(
        ([key]) => !omit.some((prop) => key === `closeButtonProps.${prop}`)
      )
    ),
  };
};
