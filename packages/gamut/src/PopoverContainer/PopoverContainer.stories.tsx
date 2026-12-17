import { Background } from '@skillsoft/gamut-styles';
import type { Meta, StoryObj } from '@storybook/react';
import { useRef, useState } from 'react';
import { expect, fn, screen, waitFor } from 'storybook/test';

import { Box, FlexBox } from '../Box';
import { FillButton } from '../Button';
import { SelectDropdown } from '../Form/inputs/SelectDropdown';
import { Text } from '../Typography';
import { PopoverContainer } from '.';

const meta: Meta<typeof PopoverContainer> = {
  title: 'Overlays/PopoverContainer',
  component: PopoverContainer,
  args: {
    alignment: 'top-start',
    allowPageInteraction: true,
    isOpen: true,
    inline: true,
    x: 0,
    y: 0,
    offset: 20,
  },
  argTypes: {
    targetRef: {
      control: {
        disable: true,
      },
    },
  },
  render: function PopoverDemo(args) {
    const target = useRef<HTMLDivElement>(null);

    return (
      <FlexBox minHeight="480px" position="relative" width={1}>
        <FlexBox center flex={1}>
          <PopoverContainer
            {...args}
            focusOnProps={{ autoFocus: false }}
            isOpen
            targetRef={target}
          >
            <Background
              alignItems="center"
              bg="viz-2"
              dimensions="100px"
              display="flex"
              flexDirection="column"
              justifyContent="center"
            >
              Pop Tart
            </Background>
          </PopoverContainer>
          <FlexBox
            alignItems="center"
            border={1}
            dimensions="200px"
            justifyContent="center"
            ref={target}
          >
            This balanced breakfast
          </FlexBox>
        </FlexBox>
      </FlexBox>
    );
  },
};

export default meta;
type Story = StoryObj<typeof PopoverContainer>;

const SINGLE_DIRECTIONS = ['top', 'bottom', 'start', 'end'] as const;

const MULTI_DIRECTIONS = [
  'top-start',
  'top-end',
  'bottom-end',
  'bottom-start',
] as const;

export const Default: Story = {
  play: ({ canvas }) => {
    canvas.getByText('Pop Tart');
  },
};

export const Alignment: Story = {
  render: function AlignmentDemo(args) {
    const target = useRef<HTMLDivElement>(null);

    return (
      <FlexBox minHeight="480px" position="relative" width={1}>
        <FlexBox center flex={1}>
          {[...SINGLE_DIRECTIONS, ...MULTI_DIRECTIONS].map((alignment) => {
            return (
              <PopoverContainer
                alignment={alignment}
                focusOnProps={{ autoFocus: false }}
                inline={args.inline}
                isOpen
                key={alignment}
                offset={20}
                targetRef={target}
              >
                <Background
                  alignItems="center"
                  bg="viz-2"
                  dimensions="100px"
                  display="flex"
                  flexDirection="column"
                  justifyContent="center"
                >
                  {alignment.split('-').map((val) => (
                    <Text as="p" key={val} variant="p-small">
                      {val}
                    </Text>
                  ))}
                </Background>
              </PopoverContainer>
            );
          })}
          <FlexBox
            alignItems="center"
            border={1}
            dimensions="200px"
            justifyContent="center"
            ref={target}
          >
            Transform Axis
          </FlexBox>
        </FlexBox>
      </FlexBox>
    );
  },
};

export const InvertAxis: Story = {
  render: function InvertAxisDemo(args) {
    const target = useRef<HTMLDivElement>(null);

    return (
      <FlexBox minHeight="480px" position="relative" width={1}>
        <FlexBox center flex={1}>
          {(['x', 'y'] as const).map((axis) => {
            return MULTI_DIRECTIONS.map((alignment) => {
              return (
                <PopoverContainer
                  alignment={alignment}
                  focusOnProps={{ autoFocus: false }}
                  inline={args.inline}
                  invertAxis={axis}
                  isOpen
                  key={`${alignment}-${axis}`}
                  offset={20}
                  targetRef={target}
                >
                  <Background
                    alignItems="center"
                    bg="viz-2"
                    dimensions="100px"
                    display="flex"
                    flexDirection="column"
                    justifyContent="center"
                  >
                    <Text as="p" variant="p-small">
                      {alignment}
                    </Text>
                    <Text as="p" variant="p-small">
                      {axis} - axis
                    </Text>
                  </Background>
                </PopoverContainer>
              );
            });
          })}
          <FlexBox
            alignItems="center"
            border={1}
            dimensions="200px"
            justifyContent="center"
            ref={target}
          >
            Transform Axis
          </FlexBox>
        </FlexBox>
      </FlexBox>
    );
  },
};

export const WithSelectDropdown: Story = {
  args: { inline: false, onRequestClose: fn() },
  render: function PopoverWithSelect(args) {
    const target = useRef<HTMLDivElement>(null);
    const [isOpen, setIsOpen] = useState(false);

    return (
      <FlexBox minHeight="320px" p={16}>
        <Box ref={target}>
          <FillButton onClick={() => setIsOpen(true)}>Open popover</FillButton>
        </Box>
        <PopoverContainer
          {...args}
          alignment="bottom-start"
          isOpen={isOpen}
          targetRef={target}
          onRequestClose={() => {
            setIsOpen(false);
            args.onRequestClose?.();
          }}
        >
          <Background bg="surface-raised" p={16} width="240px">
            <SelectDropdown
              aria-label="Fruit"
              name="popover-fruit"
              options={['Apple', 'Banana']}
            />
          </Background>
        </PopoverContainer>
      </FlexBox>
    );
  },
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Open popover' }));
    await userEvent.click(await screen.findByRole('combobox'));
    await userEvent.click(
      await screen.findByRole('option', { name: 'Banana' })
    );

    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull());
    screen.getByTestId('popover-content-container');
    screen.getByText('Banana');
    await expect(args.onRequestClose).not.toHaveBeenCalled();
  },
};
