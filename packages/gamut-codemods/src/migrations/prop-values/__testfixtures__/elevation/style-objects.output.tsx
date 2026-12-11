import styled from '@emotion/styled';
import { Box, css, zIndexes } from '@skillsoft/gamut-styles';

const Sticky = styled.div({ position: 'sticky', zIndex: 2 });

const Badge = styled(Box)(
  css({ position: 'absolute', zIndex: 1, boxShadow: 'low' })
);

const Behind = styled.span({ zIndex: -1 });

const styles = { 'z-index': 10 };

const onScale = { zIndex: zIndexes.modal, other: { zIndex: 'appBar' } };

const Header = styled.header`
  z-index: 15;
`;
