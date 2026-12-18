import {
  DeleteIcon,
  SmileyStarEyesIcon,
  SparkleIcon,
  StudyBookIcon,
} from '@skillsoft/gamut-icons';
import type { Meta, StoryObj } from '@storybook/react';
import { useLayoutEffect, useRef, useState } from 'react';
import { expect, fn, screen, waitFor } from 'storybook/test';

import { BodyPortal } from '../../BodyPortal';
import { Box, FlexBox } from '../../Box';
import { FillButton, IconButton, StrokeButton } from '../../Button';
import { Toast } from '../../Toast/Toast';
import { ToolTip } from '.';

const meta: Meta<typeof ToolTip> = {
  title: 'Feedback/Tips/ToolTip',
  component: ToolTip,
  args: { id: 'fill-id', info: 'Tooltip' },
};

export default meta;
type Story = StoryObj<typeof ToolTip>;

const onTipTargetClick = fn();

const focusWithKeyboard = async (
  userEvent: Parameters<NonNullable<Story['play']>>[0]['userEvent'],
  element: HTMLElement
) => {
  for (let i = 0; i < 20 && document.activeElement !== element; i += 1) {
    await userEvent.tab();
  }
  await expect(element).toHaveFocus();
};

const expectFloatingTipShown = (text: string) =>
  waitFor(() => expect(screen.queryAllByText(text)).toHaveLength(2));

const expectFloatingTipHidden = (text: string) =>
  waitFor(() => expect(screen.queryAllByText(text)).toHaveLength(1));

export const Default: Story = {
  render: (args) => (
    <FlexBox center m={24} py={64}>
      <ToolTip {...args}>
        <FillButton
          aria-describedby="fill-id"
          icon={SparkleIcon}
          onClick={onTipTargetClick}
        >
          Click me
        </FillButton>
      </ToolTip>
    </FlexBox>
  ),
  play: async ({ canvas, userEvent }) => {
    const tip = canvas.getByRole('tooltip', { hidden: true });
    await expect(tip).toHaveTextContent('Tooltip');
    await expect(tip).not.toBeVisible();

    await focusWithKeyboard(
      userEvent,
      canvas.getByRole('button', { name: 'Click me' })
    );
    await waitFor(() => expect(tip).toBeVisible());

    await userEvent.click(canvas.getByRole('button', { name: 'Click me' }));
    await expect(onTipTargetClick).toHaveBeenCalled();
  },
};

export const Floating: Story = {
  render: () => (
    <FlexBox center justifyContent="space-around">
      <IconButton
        icon={SmileyStarEyesIcon}
        tip="Wonder at the majesty of the universe"
        tipProps={{ alignment: 'bottom-center', placement: 'floating' }}
      />
      <ToolTip
        id="floating-ex"
        info="Tooltip for a FillButton"
        placement="floating"
      >
        <FillButton
          aria-describedby="floating-ex"
          icon={StudyBookIcon}
          onClick={onTipTargetClick}
        >
          Also floating
        </FillButton>
      </ToolTip>
      <IconButton
        icon={SmileyStarEyesIcon}
        tip="Wonder at the majesty of the universe"
        tipProps={{ alignment: 'end-center', placement: 'floating' }}
      />
      <IconButton
        icon={SmileyStarEyesIcon}
        tip="Wonder at the majesty of the universe"
        tipProps={{ alignment: 'start-center', placement: 'floating' }}
      />
    </FlexBox>
  ),
  play: async ({ canvas, userEvent }) => {
    const tipText = 'Tooltip for a FillButton';
    await expect(canvas.getByText(tipText)).toHaveAttribute('role', 'tooltip');
    await expect(screen.queryAllByText(tipText)).toHaveLength(1);

    const button = canvas.getByRole('button', { name: 'Also floating' });
    await userEvent.hover(button);
    await expectFloatingTipShown(tipText);
    await userEvent.unhover(button);
    await expectFloatingTipHidden(tipText);

    button.focus();
    await expectFloatingTipShown(tipText);
    button.blur();
    await expectFloatingTipHidden(tipText);

    await userEvent.click(button);
    await expect(onTipTargetClick).toHaveBeenCalled();
  },
};

export const FloatingOverToast: Story = {
  // The toast is `position: fixed` at the button's window position measured
  // on mount. Inline on the docs page that lands off-screen and doesn't scroll,
  // so render this story in its own iframe there.
  parameters: { docs: { story: { inline: false, height: '360px' } } },
  render: function FloatingOverToast() {
    const targetRef = useRef<HTMLDivElement>(null);
    const [toastTop, setToastTop] = useState<number>();

    useLayoutEffect(() => {
      setToastTop(targetRef.current?.getBoundingClientRect().bottom);
    }, []);

    return (
      <FlexBox center py={64}>
        <Box ref={targetRef}>
          <ToolTip
            alignment="bottom-center"
            id="over-toast"
            info="Tooltip over a toast"
            placement="floating"
          >
            <FillButton aria-describedby="over-toast">Hover me</FillButton>
          </ToolTip>
        </Box>
        {toastTop !== undefined && (
          // Same layer `Toaster` renders toasts in, placed under the button.
          <BodyPortal zIndex="topmost">
            <FlexBox
              justifyContent="center"
              left={0}
              position="fixed"
              right={0}
              top={`${toastTop}px`}
            >
              <Toast onClose={() => {}}>A toast under the tooltip</Toast>
            </FlexBox>
          </BodyPortal>
        )}
      </FlexBox>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const toast = (
      await screen.findByText('A toast under the tooltip')
    ).closest<HTMLElement>('[role="status"]')!;
    await userEvent.hover(canvas.getByRole('button', { name: 'Hover me' }));
    await expectFloatingTipShown('Tooltip over a toast');

    const tip = screen
      .getAllByText('Tooltip over a toast')
      .find((node) => node.closest('[data-floating="popover"]'))!;
    await waitFor(async () => {
      const box = tip.getBoundingClientRect();
      const cover = toast.getBoundingClientRect();
      const x =
        (Math.max(box.left, cover.left) + Math.min(box.right, cover.right)) / 2;
      const y =
        (Math.max(box.top, cover.top) + Math.min(box.bottom, cover.bottom)) / 2;
      await expect(box.bottom).toBeGreaterThan(cover.top);
      await expect(tip.contains(document.elementFromPoint(x, y))).toBe(true);
    });
  },
};

export const Disabled: Story = {
  render: () => (
    <FlexBox center m={24}>
      <ToolTip id="disabled-ex" info="Tooltip still shows" placement="floating">
        <FillButton
          aria-describedby="disabled-ex"
          aria-disabled
          icon={DeleteIcon}
        >
          Using aria-disabled
        </FillButton>
      </ToolTip>
    </FlexBox>
  ),
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Using aria-disabled' });
    await expect(button).toHaveAttribute('aria-disabled', 'true');

    await userEvent.hover(button);
    await expectFloatingTipShown('Tooltip still shows');
  },
};

export const CloseOnClick: Story = {
  render: () => (
    <FlexBox center justifyContent="space-around" pt={48}>
      <ToolTip
        id="coc-floating"
        info="Closes on click (floating)"
        placement="floating"
      >
        <StrokeButton aria-describedby="coc-floating">Floating</StrokeButton>
      </ToolTip>
      <ToolTip
        alignment="bottom-center"
        id="coc-inline"
        info="Closes on click (inline)"
        placement="inline"
      >
        <StrokeButton aria-describedby="coc-inline">Inline</StrokeButton>
      </ToolTip>
      <ToolTip
        closeOnClick={false}
        id="stays-floating"
        info="Stays open on click (floating)"
        placement="floating"
      >
        <StrokeButton aria-describedby="stays-floating">
          Floating (stays open)
        </StrokeButton>
      </ToolTip>
      <ToolTip
        closeOnClick={false}
        id="stays-inline"
        info="Stays open on click (inline)"
        placement="inline"
      >
        <StrokeButton aria-describedby="stays-inline">
          Inline (stays open)
        </StrokeButton>
      </ToolTip>
    </FlexBox>
  ),
  play: async ({ canvas, userEvent }) => {
    const closes = canvas.getByRole('button', { name: 'Floating' });
    await userEvent.hover(closes);
    await expectFloatingTipShown('Closes on click (floating)');
    await userEvent.click(closes);
    await expectFloatingTipHidden('Closes on click (floating)');
    await userEvent.unhover(closes);

    const staysOpen = canvas.getByRole('button', {
      name: 'Floating (stays open)',
    });
    await userEvent.hover(staysOpen);
    await expectFloatingTipShown('Stays open on click (floating)');
    await userEvent.click(staysOpen);
    await new Promise((resolve) => setTimeout(resolve, 300));
    await expect(
      screen.queryAllByText('Stays open on click (floating)')
    ).toHaveLength(2);
    await userEvent.unhover(staysOpen);

    const inlineCloses = canvas.getByText('Closes on click (inline)');
    await focusWithKeyboard(
      userEvent,
      canvas.getByRole('button', { name: 'Inline' })
    );
    await waitFor(() => expect(inlineCloses).toBeVisible());
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(inlineCloses).not.toBeVisible());

    const inlineStays = canvas.getByText('Stays open on click (inline)');
    await focusWithKeyboard(
      userEvent,
      canvas.getByRole('button', { name: 'Inline (stays open)' })
    );
    await waitFor(() => expect(inlineStays).toBeVisible());
    await userEvent.keyboard('{Enter}');
    await new Promise((resolve) => setTimeout(resolve, 300));
    await expect(inlineStays).toBeVisible();
  },
};

export const HorizontalAlignmentsRtl: Story = {
  tags: ['!autodocs'],
  globals: { direction: 'rtl' },
  render: () => (
    <FlexBox justifyContent="space-around" width="95%">
      <IconButton
        icon={SparkleIcon}
        tip="Inline (Leading)"
        tipProps={{ alignment: 'start-center' }}
      />
      <IconButton
        icon={SparkleIcon}
        tip="Inline (Trailing)"
        tipProps={{ alignment: 'end-center' }}
      />
      <IconButton
        icon={SparkleIcon}
        tip="Floating (Leading)"
        tipProps={{ alignment: 'start-center', placement: 'floating' }}
      />
      <IconButton
        icon={DeleteIcon}
        tip="Floating (Trailing)"
        tipProps={{ alignment: 'end-center', placement: 'floating' }}
      />
    </FlexBox>
  ),
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Floating (Leading)' });
    await userEvent.hover(button);

    await waitFor(async () => {
      const tip = screen.getByTestId('popover-content-container');
      await expect(tip.getBoundingClientRect().left).toBeGreaterThanOrEqual(
        button.getBoundingClientRect().right - 1
      );
    });
  },
};
