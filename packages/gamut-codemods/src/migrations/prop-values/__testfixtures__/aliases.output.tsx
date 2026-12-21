import { SelectDropdown, StrokeButton } from '@skillsoft/gamut';
import styled from 'styled-components';

const SmallStroke = styled(StrokeButton)`
  margin: 0;
`;

const UserSelect = SelectDropdown as React.ComponentType<Props>;

export const ExportedStroke = styled(StrokeButton)``;

export const Placement = () => (
  <>
    <SmallStroke size="sm">Small</SmallStroke>
    <UserSelect size="sm" />
    <ExportedStroke iconPosition="start" />
  </>
);
