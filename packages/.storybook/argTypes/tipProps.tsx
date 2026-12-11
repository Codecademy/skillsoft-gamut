import { tipCenterAlignmentOptions, tipPlacementOptions } from './tipOptions';

export const tipPropsArgTypes = {
  tipProps: {
    table: {
      disable: true, // Disable the tipProps property from the storybook table in favor of the nested args
    },
  },
  'tipProps.placement': {
    control: 'radio',
    options: tipPlacementOptions,
    description: 'Whether the tooltip renders inline or floats above the page',
    table: {
      type: { summary: tipPlacementOptions.join(' | ') },
      defaultValue: { summary: 'inline' },
    },
  },
  'tipProps.alignment': {
    control: 'radio',
    options: tipCenterAlignmentOptions,
    description: 'The alignment of the tooltip',
    table: {
      type: { summary: tipCenterAlignmentOptions.join(' | ') },
      defaultValue: { summary: 'top-center' },
    },
  },
  'tipProps.closeOnClick': {
    control: 'boolean',
    description:
      'Whether the tooltip closes when the trigger is clicked or activated with the keyboard',
    table: {
      type: { summary: 'boolean' },
      defaultValue: { summary: 'true' },
    },
  },
} as const;
