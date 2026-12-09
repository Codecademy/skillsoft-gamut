const submitTypeOptions = ['fill', 'cta'] as const;

const submitPositionOptions = ['start', 'center', 'end', 'stretch'] as const;

export const gridFormArgTypes = {
  validation: { control: 'radio' },
  'submit.type': {
    control: 'radio',
    options: submitTypeOptions,
    table: {
      defaultValue: { summary: 'fill' },
      type: { summary: submitTypeOptions.join(' | ') },
    },
    description: 'The type of the submit button.',
  },
  'submit.position': {
    control: 'radio',
    options: submitPositionOptions,
    table: {
      defaultValue: { summary: 'start' },
      type: { summary: submitPositionOptions.join(' | ') },
    },
    description: 'The position of the submit button.',
  },
  'submit.size': {
    control: {
      type: 'number',
      min: 1,
      max: 12,
      step: 1,
    },
    description: 'The column size of the submit button.',
  },
  'submit.contents': {
    control: 'text',
    table: {
      type: { summary: 'string' },
    },
    description: 'The text of the submit button.',
  },
} as const;
