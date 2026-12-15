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
    await expect(canvas.queryByText('50%')).toBeNull();
    await expect(canvas.queryByRole('img', { hidden: true })).toBeNull();
  },
};

export const WithLabel: Story = {
  args: {
    size: 'lg',
    percent: 1,
    minimumPercent: 10,
  },
  play: async ({ canvas }) => {
    canvas.getByText('Progress: 1%');
    // Two copies of the label (track and bar), both decorative: the screen
    // reader value comes from the visually hidden "Progress" label.
    const copies = canvas.getAllByText('1%');
    await expect(copies).toHaveLength(2);
    for (const copy of copies) {
      await expect(copy.closest('[aria-hidden="true"]')).not.toBeNull();
    }

    const track = canvas.getByRole('figure').getBoundingClientRect().width;
    const bar = canvas
      .getByTestId('progress-bar-bar')
      .getBoundingClientRect().width;
    await expect(bar / track).toBeCloseTo(0.1, 2);
  },
};

export const FlatWithPattern: Story = {
  args: {
    size: 'xl',
    percent: 33,
    pattern: patterns.DiagonalADense,
    flat: 'flat-bottom',
  },
  play: ({ canvas }) => {
    canvas.getByRole('img', { hidden: true });
    canvas.getByTitle('Diagonal A Dense');
  },
};
