import * as patterns from '@skillsoft/gamut-patterns';

export const popoverPropsArgTypes = {
  'popoverProps.beak': {
    control: 'radio',
    options: ['left', 'right', 'center'],
    table: {
      type: {
        summary: 'left | right | center',
      },
    },
    description:
      'Which side to position the beak. If not provided, beak will not be rendered. Position `center` Popovers can only be used with `center` beaks.',
  },
  'popoverProps.outline': {
    control: 'boolean',
    table: {
      type: { summary: 'boolean' },
    },
    description: 'Whether to add outline style.',
  },
  'popoverProps.pattern': {
    control: 'select',
    options: Object.keys(patterns),
    mapping: patterns,
    description: 'Pattern component to use as a background.',
  },
  'popoverProps.position': {
    control: 'radio',
    options: ['above', 'below'],
    table: {
      type: {
        summary: 'above | below',
      },
    },
    description:
      'Which horizontal edge of the source component to align against.',
  },
  'popoverProps.align': {
    control: 'radio',
    options: ['left', 'right', 'center'],
    table: {
      type: {
        summary: 'left | right | center',
      },
    },
    description:
      'Which vertical edge of the source component to align against.',
  },
  'popoverProps.verticalOffset': {
    control: 'number',
    table: {
      type: {
        summary: 'number',
      },
    },
    description:
      'Number of pixels to offset the popover vertically from the source component.',
  },
  'popoverProps.horizontalOffset': {
    control: 'number',
    table: {
      type: {
        summary: 'number',
      },
    },
    description:
      'Number of pixels to offset the popover horizontally from the source component.',
  },
  'popoverProps.widthRestricted': {
    control: 'boolean',
    table: {
      type: { summary: 'boolean' },
    },
    description: 'Whether to add width restrictions to Popover.',
  },
} as const;
