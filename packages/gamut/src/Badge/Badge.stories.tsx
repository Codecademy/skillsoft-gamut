import * as icons from '@skillsoft/gamut-icons';
import type { Meta, StoryObj } from '@storybook/react';

import type { A11yGridRow } from '~storybook/blocks';
import { a11yGridStory } from '~storybook/blocks';

import { Box, FlexBox } from '../Box';
import { Badge } from '.';

const meta: Meta<typeof Badge> = {
  title: 'Status/Badge',
  component: Badge,
  args: { children: 'Badge' },
  argTypes: {
    icon: {
      control: 'select',
      options: Object.keys(icons),
      mapping: icons,
    },
  },
};

export default meta;
type Story = StoryObj<typeof Badge>;

const variants = [
  'primary',
  'secondary',
  'tertiary',
  'tertiaryFill',
  'accent',
] as const;

const grid = {
  columns: ['md', 'md with icon', 'sm', 'sm with icon'],
  rows: variants.map(
    (variant): A11yGridRow => ({
      label: variant,
      cells: {
        md: <Badge variant={variant}>New</Badge>,
        'md with icon': (
          <Badge icon={icons.MiniStarIcon} variant={variant}>
            New
          </Badge>
        ),
        sm: (
          <Badge size="sm" variant={variant}>
            New
          </Badge>
        ),
        'sm with icon': (
          <Badge icon={icons.MiniStarIcon} size="sm" variant={variant}>
            New
          </Badge>
        ),
      },
    })
  ),
};

export const Default: Story = {
  args: {},
  play: ({ canvas }) => {
    canvas.getByText('Badge');
  },
};

export const Secondary: Story = {
  args: {
    icon: icons.MiniRibbonIcon,
    variant: 'secondary',
  },
};

export const Tertiary: Story = {
  args: {
    size: 'sm',
    variant: 'tertiary',
  },
};

export const TertiaryFill: Story = {
  args: {
    icon: icons.MiniStarIcon,
    variant: 'tertiaryFill',
  },
  decorators: [
    (Story) => (
      <Box bg="surface-default" height="30px" pt={16}>
        <Box left={12} position="absolute" top={12}>
          <Story />
        </Box>
        <Box bg="text-default" height="100%" width="100%" />
      </Box>
    ),
  ],
};

export const Accent: Story = {
  args: {
    icon: icons.MiniWarningTriangleIcon,
    size: 'sm',
    variant: 'accent',
  },
};

export const Custom: Story = {
  render: (args) => (
    <FlexBox gap={8}>
      <Badge
        background="linear-gradient(91deg, var(--color-palette-warning-300) 0.08%, #FF9641 100%)"
        variant="custom"
        {...args}
      />
      <Badge bg="palette-success-300" variant="custom" {...args} />
      <Badge bg="palette-warning-300" variant="custom" {...args} />
      <Badge
        bg="palette-primary-400"
        variant="custom"
        {...args}
        icon={icons.MiniStarIcon}
      />
    </FlexBox>
  ),
};

export const BadgeGamutLight: Story = {
  tags: ['test-only'],
  ...a11yGridStory('gamutLight', grid),
};

export const BadgeGamutDark: Story = {
  tags: ['test-only'],
  ...a11yGridStory('gamutDark', grid),
};

export const BadgeCodecademyLight: Story = {
  tags: ['test-only'],
  ...a11yGridStory('codecademyLight', grid),
};

export const BadgeCodecademyDark: Story = {
  tags: ['test-only'],
  ...a11yGridStory('codecademyDark', grid),
};
