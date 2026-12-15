import * as patterns from '@skillsoft/gamut-patterns';
import type { Meta, StoryObj } from '@storybook/react';
import { expect } from 'storybook/test';

import { ProgressBar } from '.';

const meta: Meta<typeof ProgressBar> = {
  title: 'Status/ProgressBar',
  component: ProgressBar,
  args: {
    percent: 50,
  },
  argTypes: {
    pattern: {
      control: 'select',
      options: Object.keys(patterns),
      mapping: patterns,
    },
  },
};

export default meta;
type Story = StoryObj<typeof ProgressBar>;

export const Default: Story = {
  play: async ({ canvas }) => {
    canvas.getByRole('figure');
    canvas.getByText('Progress: 50%');
    await expect(canvas.queryByRole('img', { hidden: true })).toBeNull();
  },
};

export const Large: Story = {
  args: {
    size: 'lg',
    percent: 75,
  },
  play: async ({ canvas }) => {
    canvas.getByText('Progress: 75%');
    // Two copies of the label (track and bar), both decorative: the screen
    // reader value comes from the visually hidden "Progress" label.
    const copies = canvas.getAllByText('75%');
    await expect(copies).toHaveLength(2);
    for (const copy of copies) {
      await expect(copy.closest('[aria-hidden="true"]')).not.toBeNull();
    }
  },
};

export const XL: Story = {
  args: {
    size: 'xl',
    percent: 100,
    pattern: patterns.DiagonalADense,
  },
  play: ({ canvas }) => {
    canvas.getByRole('img', { hidden: true });
    canvas.getByTitle('Diagonal A Dense');
  },
};
