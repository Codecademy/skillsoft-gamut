export const buttonArgTypes = ({
  prop,
  name,
  disabled = false,
}: {
  prop: string;
  name: string;
  disabled?: boolean;
}) => ({
  [prop]: {
    table: {
      disable: true, // Disable the button prop from the storybook table in favor of the nested args
    },
  },
  [`${prop}.children`]: {
    control: 'text',
    description: `The text of the ${name}`,
    table: {
      type: { summary: 'ReactNode' },
    },
  },
  [`${prop}.href`]: {
    control: 'text',
    description: `Renders the ${name} as a link to this URL`,
    table: {
      type: { summary: 'string' },
    },
  },
  [`${prop}.onClick`]: {
    control: false,
    description: `Called when the ${name} is clicked`,
    table: {
      type: { summary: '(event: React.MouseEvent) => void' },
    },
  },
  ...(disabled && {
    [`${prop}.disabled`]: {
      control: 'boolean',
      description: `Whether to disable the ${name}`,
      table: {
        type: { summary: 'boolean' },
      },
    },
  }),
});
