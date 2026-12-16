import { ColorMode } from '@skillsoft/gamut-styles';
import type { Meta, StoryObj } from '@storybook/react';
import { expect, waitFor } from 'storybook/test';

import { Anchor } from '../Anchor';
import { Box, FlexBox } from '../Box';
import { Card } from '.';

const meta: Meta<typeof Card> = {
  title: 'Containers/Card',
  component: Card,
  args: {
    children: 'Hello world I am a Card',
  },
  argTypes: {
    borderRadius: {
      table: {
        defaultValue: { summary: "isInteractive ? 'md' : 'none'" },
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Card>;

export const Default: Story = {
  args: {
    shadow: 'patternRight',
    variant: 'default',
    isInteractive: true,
    borderRadius: 'md',
  },
  play: ({ canvas }) => {
    canvas.getByText('Hello world I am a Card');
  },
};

export const Variants: Story = {
  render: () => (
    <FlexBox column>
      <ColorMode bg="surface-default" mode="light">
        <FlexBox border={1} gap={16} p={24} row>
          <Box flexGrow={1}>
            <Card variant="default">Default, light mode</Card>
          </Box>
          <Box flexGrow={1}>
            <Card variant="brand">Brand, light mode</Card>
          </Box>
        </FlexBox>
      </ColorMode>
      <ColorMode bg="surface-default" mode="dark">
        <FlexBox border={1} gap={16} p={24} row>
          <Box flexGrow={1}>
            <Card variant="default">Default, dark mode</Card>
          </Box>
          <Box flexGrow={1}>
            <Card variant="brand">Brand, dark mode</Card>
          </Box>
        </FlexBox>
      </ColorMode>
    </FlexBox>
  ),
  play: ({ canvas }) => {
    canvas.getByText('Default, light mode');
    canvas.getByText('Brand, dark mode');
  },
};

export const ShadowOutline: Story = {
  render: () => (
    <FlexBox column>
      <ColorMode bg="surface-default" mode="light">
        <FlexBox border={1} gap={16} p={24} row>
          <Box flexGrow={1}>
            <Card shadow="outline" variant="default">
              Default with outline, light mode
            </Card>
          </Box>
          <Box flexGrow={1}>
            <Card shadow="outline" variant="brand">
              Brand with outline, light mode
            </Card>
          </Box>
        </FlexBox>
      </ColorMode>
      <ColorMode bg="surface-default" mode="dark">
        <FlexBox border={1} gap={16} p={24} row>
          <Box flexGrow={1}>
            <Card shadow="outline" variant="default">
              Default with outline, dark mode
            </Card>
          </Box>
          <Box flexGrow={1}>
            <Card shadow="outline" variant="brand">
              Brand with outline, dark mode
            </Card>
          </Box>
        </FlexBox>
      </ColorMode>
    </FlexBox>
  ),
};

export const ShadowPatternLeft: Story = {
  render: () => (
    <FlexBox column>
      <ColorMode bg="surface-default" mode="light">
        <FlexBox border={1} gap={16} p={24} row>
          <Box flexGrow={1}>
            <Card shadow="patternLeft" variant="default">
              Default with patternLeft, light mode
            </Card>
          </Box>
          <Box flexGrow={1}>
            <Card shadow="patternLeft" variant="brand">
              Brand with patternLeft, light mode
            </Card>
          </Box>
        </FlexBox>
      </ColorMode>
      <ColorMode bg="surface-default" mode="dark">
        <FlexBox border={1} gap={16} p={24} row>
          <Box flexGrow={1}>
            <Card shadow="patternLeft" variant="default">
              Default with patternLeft, dark mode
            </Card>
          </Box>
          <Box flexGrow={1}>
            <Card shadow="patternLeft" variant="brand">
              Brand with patternLeft, dark mode
            </Card>
          </Box>
        </FlexBox>
      </ColorMode>
    </FlexBox>
  ),
};

export const ShadowPatternRight: Story = {
  render: () => (
    <FlexBox column>
      <ColorMode bg="surface-default" mode="light">
        <FlexBox border={1} gap={16} p={24} row>
          <Box flexGrow={1}>
            <Card shadow="patternRight" variant="default">
              Default with patternRight, light mode
            </Card>
          </Box>
          <Box flexGrow={1}>
            <Card shadow="patternRight" variant="brand">
              Brand with patternRight, light mode
            </Card>
          </Box>
        </FlexBox>
      </ColorMode>
      <ColorMode bg="surface-default" mode="dark">
        <FlexBox border={1} gap={16} p={24} row>
          <Box flexGrow={1}>
            <Card shadow="patternRight" variant="default">
              Default with patternRight, dark mode
            </Card>
          </Box>
          <Box flexGrow={1}>
            <Card shadow="patternRight" variant="brand">
              Brand with patternRight, dark mode
            </Card>
          </Box>
        </FlexBox>
      </ColorMode>
    </FlexBox>
  ),
};

export const IsInteractive: Story = {
  render: () => (
    <FlexBox column>
      <ColorMode bg="surface-default" mode="light">
        <FlexBox border={1} gap={16} p={24} row>
          <Box flexGrow={1}>
            <Anchor dimensions={1} href="" variant="interface">
              <Card isInteractive shadow="patternRight" variant="default">
                Default, patternRight and isInteractive, light mode
              </Card>
            </Anchor>
          </Box>
          <Box flexGrow={1}>
            <Anchor dimensions={1} href="" variant="interface">
              <Card isInteractive shadow="outline" variant="brand">
                Brand, outline and isInteractive, light mode
              </Card>
            </Anchor>
          </Box>
        </FlexBox>
      </ColorMode>
      <ColorMode bg="surface-default" mode="dark">
        <FlexBox border={1} gap={16} p={24} row>
          <Box flexGrow={1}>
            <Anchor dimensions={1} href="" variant="interface">
              <Card isInteractive shadow="patternLeft" variant="default">
                Default, patternLeft and isInteractive, dark mode
              </Card>
            </Anchor>
          </Box>
          <Box flexGrow={1}>
            <Anchor dimensions={1} href="" variant="interface">
              <Card isInteractive shadow="none" variant="brand">
                Brand, no shadow and isInteractive, dark mode
              </Card>
            </Anchor>
          </Box>
        </FlexBox>
      </ColorMode>
    </FlexBox>
  ),
  play: async ({ canvas, userEvent }) => {
    const patternRight = canvas.getByText(
      'Default, patternRight and isInteractive, light mode'
    );
    const outline = canvas.getByText(
      'Brand, outline and isInteractive, light mode'
    );

    for (const card of [patternRight, outline]) {
      const { boxShadow } = getComputedStyle(card);

      await userEvent.hover(card);
      await waitFor(() =>
        expect(getComputedStyle(card).boxShadow).not.toBe(boxShadow)
      );
      await userEvent.unhover(card);
    }
  },
};
