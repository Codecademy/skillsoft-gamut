import type { Meta, StoryObj } from '@storybook/react';
import { useEffect, useState } from 'react';
import { expect, fn } from 'storybook/test';

import { Text } from '../Typography';
import { Toggle } from '.';

const meta: Meta<typeof Toggle> = {
  title: 'Actions/Toggle',
  component: Toggle,
  args: {
    label: 'Toggle me',
    checked: false,
    onChange: fn(),
  },
  render: function ControlledToggle(args) {
    const [checked, setChecked] = useState(args.checked);

    useEffect(() => setChecked(args.checked), [args.checked]);

    if (args.as === 'button') {
      return (
        <Toggle
          {...args}
          checked={checked}
          onClick={(event) => {
            setChecked((value) => !value);
            args.onClick?.(event);
          }}
        />
      );
    }

    return (
      <Toggle
        {...args}
        checked={checked}
        onChange={(event) => {
          setChecked((value) => !value);
          args.onChange?.(event);
        }}
      />
    );
  },
};

export default meta;
type Story = StoryObj<typeof Toggle>;

export const Default: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const toggle = canvas.getByRole('checkbox', { name: 'Toggle me' });
    await expect(toggle).not.toBeChecked();

    await userEvent.click(toggle);
    await expect(toggle).toBeChecked();
    await expect(args.onChange).toHaveBeenCalledTimes(1);

    await userEvent.click(toggle);
    await expect(toggle).not.toBeChecked();
    await expect(args.onChange).toHaveBeenCalledTimes(2);
  },
};

export const AriaLabelOnly: Story = {
  args: {
    label: undefined,
    ariaLabel: 'Accessible toggle',
  },
  play: ({ canvas }) => {
    canvas.getByLabelText('Accessible toggle');
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
  },
  play: async ({ args, canvas, userEvent }) => {
    const toggle = canvas.getByRole('checkbox');
    await expect(toggle).toBeDisabled();

    await userEvent.click(canvas.getByText('Toggle me'));
    await expect(toggle).not.toBeChecked();
    await expect(args.onChange).not.toHaveBeenCalled();
  },
};

export const ReactComponentLabel: Story = {
  args: {
    label: <Text>I am a Text component</Text>,
    ariaLabel: 'Hello there',
  },
  play: ({ canvas }) => {
    canvas.getByText('I am a Text component');
    canvas.getByLabelText('Hello there');
  },
};

export const ButtonElement: Story = {
  args: {
    as: 'button',
    checked: true,
    label: 'button toggle',
    onChange: undefined,
    onClick: fn(),
  },
  play: async ({ args, canvas, userEvent }) => {
    const toggle = canvas.getByRole('switch', { name: 'button toggle' });
    await expect(toggle).toBeChecked();

    await userEvent.click(toggle);
    await expect(toggle).not.toBeChecked();
    await expect(args.onClick).toHaveBeenCalledTimes(1);

    await userEvent.click(toggle);
    await expect(toggle).toBeChecked();
    await expect(args.onClick).toHaveBeenCalledTimes(2);
  },
};

export const DisabledButton: Story = {
  args: {
    as: 'button',
    disabled: true,
    label: 'disabled button toggle',
    onChange: undefined,
    onClick: fn(),
  },
  play: async ({ args, canvas, userEvent }) => {
    const toggle = canvas.getByRole('switch');
    await expect(toggle).toBeDisabled();

    await userEvent.click(canvas.getByText('disabled button toggle'));
    await expect(toggle).not.toBeChecked();
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};
