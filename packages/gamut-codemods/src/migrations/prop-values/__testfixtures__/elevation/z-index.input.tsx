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
    <Box position="relative" zIndex={1} />
    <Box position="absolute" zIndex={-1} />
    <FlexBox zIndex={0} />
    <Box zIndex={open ? 1 : 0} />
    <Box zIndex="modal" />
    <Box zIndex={zIndexes.foreground + 1} />
    <Box zIndex={2} />
    <Box zIndex={layer} />
    <ToolTip info="Tip" zIndex={1}>
      Hover
    </ToolTip>
    <BodyPortal zIndex={5}>Popover</BodyPortal>
    <BodyPortal zIndex={1}>Floating</BodyPortal>
    <Overlay isOpen zIndex={3} onRequestClose={() => {}}>
      Overlay
    </Overlay>
    <Modal isOpen zIndex={3} onRequestClose={() => {}} />
    <Dialog
      isOpen
      zIndex={10}
      title="Confirm"
      confirmCta={{ children: 'OK' }}
      onRequestClose={() => {}}
    />
    <SelectDropdown name="pick" options={[]} zIndex={2} />
    <SelectDropdown name="lifted" options={[]} zIndex={3} />
    <SelectDropdown name="high" options={[]} zIndex={1000} />
    <Local zIndex={1} />
  </>
);
