import {
  Alert,
  InfoTip,
  ListCol,
  Popover,
  PopoverContainer,
  Toggle,
} from '@skillsoft/gamut';

export const Placement = () => (
  <>
    <Alert iconPosition="left">Heads up</Alert>
    <Popover align="right" beak="left" />
    <PopoverContainer alignment="top-left" />
    <InfoTip alignment="left-center" info="More" />
    <Toggle label="Label" labelSide="left" />
    <ListCol justify="right">Cell</ListCol>
  </>
);
