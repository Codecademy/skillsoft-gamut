import type { Meta, StoryObj } from '@storybook/react';
import { expect, fn } from 'storybook/test';

import { Toast } from './Toast';

const meta: Meta<typeof Toast> = {
  title: 'Feedback/Toast',
  component: Toast,
  args: {
    onClose: fn(),
  },
};

export default meta;
type Story = StoryObj<typeof Toast>;

export const Default: Story = {
  args: {
    icon: 'https://static-assets.codecademy.com/assets/achievements/weekly-streak-4.svg',
    title: 'I have a toast!',
    children: "Here's to us :)",
  },
  play: async ({ args, canvas, userEvent }) => {
    const toast = canvas.getByRole('status');
    await expect(toast.childNodes).toHaveLength(4);
    await expect(toast.childNodes[0].childNodes).toHaveLength(0);

    await userEvent.click(
      canvas.getByRole('button', { name: 'Dismiss Toast' })
    );
    await expect(args.onClose).toHaveBeenCalledTimes(1);
  },
};
