import { Background } from '@skillsoft/gamut-styles';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import { expect, fn, waitFor } from 'storybook/test';

import { FlexBox } from '../Box';
import { Text } from '../Typography';
import { Disclosure } from '.';

const meta: Meta<typeof Disclosure> = {
  title: 'Containers/Disclosure',
  component: Disclosure,
  args: {},
};

export default meta;
type Story = StoryObj<typeof Disclosure>;

const withPrimaryBackground: Decorator = (StoryComponent) => (
  <Background bg="background-primary">
    <FlexBox p={16}>
      <StoryComponent />
    </FlexBox>
  </Background>
);

export const Default: Story = {
  args: {
    heading: 'All the options',
    body: (
      <Text maxWidth="600px">
        Lorem ipsum dolor sit, amet consectetur adipisicing elit. Quis tempore
        voluptatum, hic ipsum cum commodi laudantium? Mollitia quod totam
        consequuntur facere, praesentium cumque nesciunt debitis officiis, ipsa
        sapiente recusandae iusto.
      </Text>
    ),
    overline: 'overline is text-secondary and fontFamily: accent',
    subheading: 'subheading is text-secondary',
    ctaText: 'Optional button - must include a callback!',
    ctaCallback: fn(),
    hasPanelBg: true,
    initiallyExpanded: true,
  },
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: /All the options/ });
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    canvas.getByText(/Quis tempore voluptatum/);

    await userEvent.click(button);
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    await waitFor(() =>
      expect(canvas.queryByText(/Quis tempore voluptatum/)).toBeNull()
    );

    await userEvent.click(button);
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    canvas.getByText(/Quis tempore voluptatum/);

    await userEvent.click(
      canvas.getByRole('button', {
        name: 'Optional button - must include a callback!',
      })
    );
    await expect(args.ctaCallback).toHaveBeenCalledTimes(1);
  },
};

export const SubtleBgBordered: Story = {
  args: {
    body: 'Uses `background-selected`. For this example there is a `<Background>` set to `"background-primary"`.',
    heading: 'subtle',
    spacing: 'condensed',
    variant: 'subtle',
  },
  decorators: [withPrimaryBackground],
};

export const Transparent: Story = {
  args: {
    body: 'Notice the border and it uses `background-current` to inherit the existing background color.',
    heading: 'transparent',
    spacing: 'compact',
    variant: 'transparent',
  },
  decorators: [withPrimaryBackground],
};
