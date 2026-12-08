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
    variant: {
      table: { defaultValue: { summary: 'default' } },
    },
  },
};

export default meta;
type Story = StoryObj<typeof ProgressBar>;

export const Default: Story = {
  args: {
    variant: 'default',
  },
  play: async ({ canvas }) => {
    canvas.getByRole('figure');
    canvas.getByText('Progress: 50%');
    await expect(canvas.queryByRole('img', { hidden: true })).toBeNull();
  },
};

export const Blue: Story = {
  args: {
    variant: 'blue',
  },
};

export const Yellow: Story = {
  args: {
    variant: 'yellow',
  },
};

export const Small: Story = {
  args: {
    size: 'small',
    percent: 25,
  },
};

export const Medium: Story = {
  args: {
    size: 'medium',
    percent: 50,
    variant: 'yellow',
  },
};

export const Large: Story = {
  args: {
    size: 'large',
    percent: 75,
    variant: 'blue',
  },
  play: async ({ canvas }) => {
    canvas.getByText('Progress: 75%');
    await expect(canvas.getByText('75%')).toHaveAttribute(
      'aria-hidden',
      'true'
    );
  },
};

export const XL: Story = {
  args: {
    size: 'xl',
    percent: 100,
    variant: 'yellow',
  },
};

export const PatternBackgroundStripesDense: Story = {
  args: {
    size: 'medium',
    variant: 'blue',
    pattern: patterns.DiagonalADense,
    percent: 33,
  },
  play: ({ canvas }) => {
    canvas.getByRole('img', { hidden: true });
    canvas.getByTitle('Diagonal A Dense');
  },
};
