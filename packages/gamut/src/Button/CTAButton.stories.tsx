import type { Meta, StoryObj } from '@storybook/react';

import { CTAButton } from './CTAButton';

const meta: Meta<typeof CTAButton> = {
  title: 'Actions/Buttons/CTAButton',
  component: CTAButton,
  args: {
    children: 'Click Me',
    disabled: false,
  },
  argTypes: {
    as: {
      table: {
        disable: true,
      },
    },
  },
};

export default meta;

type Story = StoryObj<typeof CTAButton>;

export const Default: Story = {
  args: {},
  play: ({ canvas }) => {
    canvas.getByRole('button', { name: 'Click Me' });
  },
};
