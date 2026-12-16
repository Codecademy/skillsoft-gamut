import * as icons from '@skillsoft/gamut-icons';
import type { Meta, StoryObj } from '@storybook/react';
import { expect, fn, screen, waitFor } from 'storybook/test';
import type { TypeWithDeepControls } from 'storybook-addon-deep-controls';

import { tipPropsArgTypes } from '~storybook/argTypes';

import { IconButton } from './IconButton';

const meta: TypeWithDeepControls<Meta<typeof IconButton>> = {
  title: 'Actions/Buttons/IconButton',
  component: IconButton,
  parameters: { deepControls: { enabled: true } },
  args: {
    disabled: false,
    size: 'md',
    icon: icons.SearchIcon,
    tip: 'ToolTip',
    tipProps: { placement: 'floating', alignment: 'top-center' },
    variant: 'secondary',
    onClick: fn(),
  },
  argTypes: {
    variant: {
      control: 'radio',
    },
    size: {
      control: 'radio',
      table: { defaultValue: { summary: 'md' } },
    },
    icon: {
      control: 'select',
      options: Object.keys(icons),
      mapping: icons,
    },
    as: {
      table: {
        disable: true,
      },
    },
    ...tipPropsArgTypes,
  },
};

export default meta;

type Story = StoryObj<typeof IconButton>;

export const Default: Story = {
  args: {},
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'ToolTip' });
    canvas.getByRole('img', { hidden: true });
    await expect(
      canvas.getByRole('tooltip', { hidden: true })
    ).toHaveTextContent('ToolTip');

    await expect(screen.queryAllByText('ToolTip')).toHaveLength(1);
    await userEvent.hover(button);
    await waitFor(() =>
      expect(screen.queryAllByText('ToolTip')).toHaveLength(2)
    );

    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalled();
  },
};

export const AriaLabel: Story = {
  args: {
    'aria-label': 'Search the catalog',
  },
  play: async ({ canvas }) => {
    canvas.getByRole('button', { name: 'Search the catalog' });
    await expect(
      canvas.getByRole('tooltip', { hidden: true })
    ).toHaveTextContent('ToolTip');
  },
};
