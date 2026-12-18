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
    <FillButton size="normal">Normal</FillButton>
    <FillButton size='small'>Small</FillButton>
    <FillButton size={'large'}>Large</FillButton>
    <Input size="base" />
    <Input size="small" />
    <Badge size="base">Label</Badge>
    <Modal isOpen size="small" onRequestClose={() => {}} />
    <Modal isOpen size="medium" onRequestClose={() => {}} />
    <Modal isOpen size="fluid" onRequestClose={() => {}} />
    <Dialog
      isOpen
      size="large"
      title="Confirm"
      confirmCta={{ children: 'OK' }}
      onRequestClose={() => {}}
    />
    <Tag size="large">Tag</Tag>
    <ProgressBar size="medium" variant="blue" percent={40} />
  </>
);
