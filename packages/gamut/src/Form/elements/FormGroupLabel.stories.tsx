import type { Meta, StoryObj } from '@storybook/react';
import type { TypeWithDeepControls } from 'storybook-addon-deep-controls';

import { infotipNestedArgTypes } from '~storybook/argTypes';

import { FormGroupLabel } from './FormGroupLabel';

const meta: TypeWithDeepControls<Meta<typeof FormGroupLabel>> = {
  title: 'Inputs & forms/Form/FormGroupLabel',
  component: FormGroupLabel,
  parameters: { deepControls: { enabled: true } },
  args: { children: 'I am a label' },
  argTypes: {
    ...infotipNestedArgTypes,
    size: { control: 'radio' },
  },
};

export default meta;
type Story = StoryObj<typeof FormGroupLabel>;

export const Default: Story = {
  args: {
    htmlFor: 'label-default',
  },
};

export const LargeWithInfoTip: Story = {
  args: {
    children:
      'Which of these topics do you want to practice before your next assessment, and which ones do you already know well enough to skip for now?',
    htmlFor: 'label-large-infotip',
    infotip: { info: 'You can change this later.' },
    size: 'lg',
  },
};
