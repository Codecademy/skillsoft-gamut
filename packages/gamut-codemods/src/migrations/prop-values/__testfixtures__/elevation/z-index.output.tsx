import { zIndexes } from '@skillsoft/gamut-styles';
import {
  BodyPortal,
  Box,
  Dialog,
  FlexBox,
  Modal,
  Overlay,
  SelectDropdown,
  ToolTip,
} from '@skillsoft/gamut';

const Local = (props: { zIndex: number }) => null;

export const Layers = ({ open, layer }: { open: boolean; layer: number }) => (
  <>
    <Box position="relative" zIndex="foreground" />
    <Box position="absolute" zIndex="underlay" />
    <FlexBox zIndex="base" />
    <Box zIndex={open ? 'foreground' : 'base'} />
    <Box zIndex="modal" />
    <Box zIndex={zIndexes.foreground + 1} />
    <Box zIndex={2} />
    <Box zIndex={layer} />
    <ToolTip info="Tip" zIndex="foreground">
      Hover
    </ToolTip>
    <BodyPortal zIndex="popover">Popover</BodyPortal>
    <BodyPortal zIndex="floating">Floating</BodyPortal>
    <Overlay isOpen zIndex="modal" onRequestClose={() => {}}>
      Overlay
    </Overlay>
    <Modal isOpen zIndex="modal" onRequestClose={() => {}} />
    <Dialog
      isOpen
      zIndex={10}
      title="Confirm"
      confirmCta={{ children: 'OK' }}
      onRequestClose={() => {}}
    />
    <SelectDropdown name="pick" options={[]} zIndex="popover" />
    <Local zIndex={1} />
  </>
);
