import type { Meta, StoryObj } from '@storybook/react';

import { Markdown } from '../Markdown';
import { Text } from '../Typography';
import { Box, FlexBox } from '.';

const meta: Meta<typeof Box> = {
  title: 'Containers/Boxes/Box',
  component: Box,
  args: {},
};

export default meta;

type Story = StoryObj<typeof Box>;

export const Default: Story = {
  args: {
    children: 'Hello work, I am a box!',
  },
};

export const Bordered: Story = {
  args: {
    border: 1,
    p: 8,
    children: 'I am a bordered box',
  },
};

export const Positioning: Story = {
  render: () => (
    <Box height="500px" position="relative">
      <Box bg="surface-sunken" left="0" p={16} position="absolute" top="0">
        Top Left
      </Box>
      <Box bg="surface-sunken" bottom="0" left="0" p={16} position="absolute">
        Bottom Left
      </Box>
      <Box bg="surface-sunken" p={16} position="absolute" right="0" top="0">
        Top Right
      </Box>
      <Box bg="surface-sunken" bottom="0" p={16} position="absolute" right="0">
        Bottom Right
      </Box>
    </Box>
  ),
};

/**
 * Both panels contain an identical child at `zIndex="modal"` (500), and the same
 * bar at `zIndex="foreground"` (100) crosses both. The only difference is
 * `isolation` on the right-hand panel.
 */
export const Isolation: Story = {
  render: () => (
    <Box position="relative">
      <FlexBox gap={24}>
        <Box
          bg="background-selected"
          height="220px"
          position="relative"
          width="50%"
        >
          <Box p={16}>
            <Text fontWeight="bold">Without isolation</Text>
            <Text variant="p-small">
              <Markdown
                inline
                text="`position='relative'` only — no stacking context"
              />
            </Text>
          </Box>
          <Box
            bg="primary"
            bottom={16}
            color="background-contrast"
            left={16}
            p={12}
            position="absolute"
            right={16}
            zIndex="modal"
          >
            <Text variant="p-small">
              <Markdown
                inline
                text="child `zIndex='modal'` escapes above the bar"
              />
            </Text>
          </Box>
        </Box>

        <Box
          bg="background-selected"
          height="220px"
          isolation="isolate"
          position="relative"
          width="50%"
        >
          <Box p={16}>
            <Text fontWeight="bold">With isolation</Text>
            <Text variant="p-small">
              <Markdown
                inline
                text="`isolation='isolate'` creates a stacking context"
              />
            </Text>
          </Box>
          <Box
            bg="primary"
            bottom={16}
            color="background-contrast"
            left={16}
            p={12}
            position="absolute"
            right={16}
            zIndex="modal"
          >
            <Text variant="p-small">
              <Markdown
                inline
                text="child `zIndex='modal'` is scoped — the bar covers it"
              />
            </Text>
          </Box>
        </Box>
      </FlexBox>

      <Box
        bg="feedback-warning"
        left={0}
        position="absolute"
        px={16}
        py={12}
        right={0}
        top="150px"
        zIndex="foreground"
      >
        <Text variant="p-small">
          <Markdown inline text="sibling bar — `zIndex='foreground'` (100)" />
        </Text>
      </Box>
    </Box>
  ),
};

export const Lists: Story = {
  render: () => (
    <Box as="ul" border={1} listStyle="none" p={16}>
      <Box as="li" border={1} my={8} p={8}>
        list item 1
      </Box>
      <Box as="li" border={1} my={8} p={8}>
        list item 2
      </Box>
      <Box as="li" border={1} my={8} p={8}>
        and so on
      </Box>
    </Box>
  ),
};
