import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { expect, waitFor } from 'storybook/test';

import { Box, FlexBox } from '../Box';
import { FillButton } from '../Button';
import { Text } from '../Typography';
import { DelayedRenderWrapper } from '.';

const meta: Meta<typeof DelayedRenderWrapper> = {
  title: 'Utilities/DelayedRenderWrapper',
  component: DelayedRenderWrapper,
  args: {
    delay: 1000,
  },
  argTypes: {
    delay: {
      control: { type: 'number', min: 0, step: 500 },
      description: 'Delay in milliseconds before rendering children',
      table: { defaultValue: { summary: '1000' } },
    },
  },
};

export default meta;

type Story = StoryObj<typeof DelayedRenderWrapper>;

export const Default: Story = {
  render: function DelayedRenderDemo({ delay }) {
    const [showChildren, setShowChildren] = useState(false);

    return (
      <FlexBox column gap={16}>
        <Box>
          <FillButton onClick={() => setShowChildren(!showChildren)}>
            Render!
          </FillButton>
        </Box>
        {showChildren && (
          <DelayedRenderWrapper delay={delay}>
            <Text>
              This text will be delayed by {delay} milliseconds before
              rendering.
            </Text>
          </DelayedRenderWrapper>
        )}
      </FlexBox>
    );
  },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Render!' }));
    await expect(canvas.queryByText(/This text will be delayed/)).toBeNull();
    await waitFor(() => canvas.getByText(/This text will be delayed/), {
      timeout: 2000,
    });
  },
};
