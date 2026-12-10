import type { Meta, StoryObj } from '@storybook/react';
import { useRef } from 'react';
import { expect, fn } from 'storybook/test';
import type { TypeWithDeepControls } from 'storybook-addon-deep-controls';

import { buttonArgTypes, gridFormArgTypes } from '~storybook/argTypes';

import { StrokeButton } from '../Button';
import { Column } from '../Layout';
import { GridForm } from '.';

const onSubmit = fn();
const onCancel = fn();

const meta: TypeWithDeepControls<Meta<typeof GridForm>> = {
  title: 'Inputs & forms/GridForm/Buttons',
  component: GridForm,
  parameters: {
    docs: { propsTable: false },
    deepControls: { enabled: true },
  },
  argTypes: {
    ...gridFormArgTypes,
    ...buttonArgTypes({
      prop: 'cancel',
      name: 'cancel button',
      disabled: true,
    }),
  },
  args: {
    onSubmit,
    fields: [
      {
        label: 'Simple text',
        name: 'simple-text',
        type: 'text',
        size: 12,
      },
    ],
  },
};

export default meta;
type Story = StoryObj<typeof GridForm>;

export const CancelButton: Story = {
  args: {
    cancel: {
      children: 'Cancel',
      onClick: onCancel,
    },
    submit: {
      contents: 'Submit!?',
      position: 'end',
      size: 12,
    },
  },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getAllByRole('button')).toHaveLength(2);
    await expect(
      canvas.getByRole('button', { name: 'Submit!?' })
    ).toHaveAttribute('type', 'submit');

    await userEvent.click(canvas.getByRole('button', { name: 'Cancel' }));
    await expect(onCancel).toHaveBeenCalledTimes(1);
    await expect(onSubmit).not.toHaveBeenCalled();
  },
};

export const Disabled: Story = {
  args: {
    validation: 'onChange',
    fields: [
      {
        label: 'Simple text',
        name: 'simple-text',
        type: 'text',
        size: 6,
      },
    ],
    submit: {
      contents: 'Disabled Submit!?',
      disabled: true,
      position: 'end',
      size: 4,
    },
  },
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Disabled Submit!?' });
    await expect(button).toBeDisabled();

    await userEvent.type(
      canvas.getByRole('textbox', { name: 'Simple text' }),
      'valid'
    );
    await expect(button).toBeDisabled();
  },
};

export const CancelLink: Story = {
  args: {
    cancel: {
      children: 'Back to settings',
      href: '/settings',
    },
    submit: {
      contents: 'Save',
      position: 'center',
      size: 12,
    },
  },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('link', { name: 'Back to settings' })
    ).toHaveAttribute('href', '/settings');
    await expect(canvas.getAllByRole('button')).toHaveLength(1);
  },
};

export const LoadingWhileSubmitting: Story = {
  render: function LoadingWhileSubmittingStory(args) {
    const finishSubmit = useRef<() => void>();

    return (
      <GridForm
        {...args}
        submit={{
          contents: 'Save',
          size: 12,
          loading: ({ isSubmitting }) => isSubmitting,
        }}
        onSubmit={(values) =>
          new Promise<void>((resolve) => {
            onSubmit(values);
            finishSubmit.current = resolve;
          })
        }
      >
        <Column size={12}>
          <StrokeButton onClick={() => finishSubmit.current?.()}>
            Finish submitting
          </StrokeButton>
        </Column>
      </GridForm>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    await expect(
      await canvas.findByRole('button', { name: 'Loading' })
    ).toBeDisabled();

    await userEvent.click(
      canvas.getByRole('button', { name: 'Finish submitting' })
    );
    await canvas.findByRole('button', { name: 'Save' });
    await expect(onSubmit).toHaveBeenCalledTimes(1);
  },
};
