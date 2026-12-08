import type { ComponentProps } from 'react';

import { Box } from '../Box';
import type { ModalContainer } from './elements';
import type { ModalBaseProps } from './types';

interface ImageProps extends Pick<ModalBaseProps, 'image'> {
  size: Exclude<
    ComponentProps<typeof ModalContainer>['size'],
    false | undefined
  >;
}

const imageHeights = {
  sm: 225,
  md: 303.75,
  lg: 382.5,
  fluid: 'max-content',
};

export const ImageContainer: React.FC<ImageProps> = ({
  image,
  size = 'fluid',
}) => {
  return (
    <Box height={imageHeights[size]} mx={-24 as any} overflow="clip">
      {image}
    </Box>
  );
};
