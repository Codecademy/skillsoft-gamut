import {
  Badge,
  Dialog,
  FillButton,
  Input,
  Modal,
  ProgressBar,
  Tag,
} from '@skillsoft/gamut';

export const Sizes = () => (
  <>
    <FillButton size="md">Normal</FillButton>
    <FillButton size='sm'>Small</FillButton>
    <FillButton size={'lg'}>Large</FillButton>
    <Input size="md" />
    <Input size="sm" />
    <Badge size="md">Label</Badge>
    <Modal isOpen size="sm" onRequestClose={() => {}} />
    <Modal isOpen size="md" onRequestClose={() => {}} />
    <Modal isOpen size="fluid" onRequestClose={() => {}} />
    <Dialog
      isOpen
      size="lg"
      title="Confirm"
      confirmCta={{ children: 'OK' }}
      onRequestClose={() => {}}
    />
    <Tag size="lg">Tag</Tag>
    <ProgressBar size="md" variant="blue" percent={40} />
  </>
);
