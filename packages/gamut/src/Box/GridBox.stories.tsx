import type { Meta, StoryObj } from '@storybook/react';

import { Box, GridBox } from '.';

const meta: Meta<typeof GridBox> = {
  title: 'Containers/Boxes/GridBox',
  component: GridBox,
  args: {
    columnGap: 16,
    gridAutoColumns: '1fr',
    gridAutoFlow: 'column',
  },
};

export default meta;

type Story = StoryObj<typeof GridBox>;

export const Default: Story = {
  render: (args) => {
    const elProps = {
      border: 1,
      p: 16,
    } as const;
    return (
      <GridBox {...args}>
        <Box {...elProps}>Child Element 1</Box>
        <Box {...elProps}>Child Element 2</Box>
        <Box {...elProps}>Child Element 3</Box>
        <Box {...elProps}>Child Element 4</Box>
      </GridBox>
    );
  },
};
