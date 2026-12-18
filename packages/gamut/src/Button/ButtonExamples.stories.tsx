import { MiniDeleteIcon, SearchIcon } from '@skillsoft/gamut-icons';
import type { Meta, StoryObj } from '@storybook/react';

import type { A11yGridRow } from '~storybook/blocks';
import { a11yGridStory } from '~storybook/blocks';

import { CTAButton } from './CTAButton';
import { FillButton } from './FillButton';
import { IconButton } from './IconButton';
import { buttonVariants } from './shared';
import { StrokeButton } from './StrokeButton';
import { TextButton } from './TextButton';

const meta: Meta<typeof FillButton> = {
  title: 'Actions/Buttons/Button Examples',
  component: FillButton,
  tags: ['test-only', '!autodocs'],
};

export default meta;
type Story = StoryObj<typeof FillButton>;

const columns = [
  'FillButton',
  'StrokeButton',
  'TextButton',
  'IconButton',
  'CTAButton',
];

const sizes = ['md', 'sm', 'lg'] as const;

const rows: A11yGridRow[] = buttonVariants.flatMap((variant) =>
  sizes.map((size) => ({
    label: `${variant} · ${size}`,
    cells: {
      FillButton: (
        <FillButton icon={MiniDeleteIcon} size={size} variant={variant}>
          Save
        </FillButton>
      ),
      StrokeButton: (
        <StrokeButton icon={MiniDeleteIcon} size={size} variant={variant}>
          Save
        </StrokeButton>
      ),
      TextButton: (
        <TextButton
          icon={MiniDeleteIcon}
          iconPosition="end"
          size={size}
          variant={variant}
        >
          Save
        </TextButton>
      ),
      IconButton: (
        <IconButton
          icon={size === 'sm' ? MiniDeleteIcon : SearchIcon}
          size={size}
          tip="Search"
          variant={variant}
        />
      ),
      CTAButton:
        variant === 'primary' && size === 'md' ? (
          <CTAButton>Get started</CTAButton>
        ) : undefined,
    },
  }))
);

const grid = { columns, rows };

export const ButtonsGamutLight: Story = a11yGridStory('gamutLight', grid);

export const ButtonsGamutDark: Story = a11yGridStory('gamutDark', grid);

export const ButtonsCodecademyLight: Story = a11yGridStory(
  'codecademyLight',
  grid
);

export const ButtonsCodecademyDark: Story = a11yGridStory(
  'codecademyDark',
  grid
);
