/**
 * The examples from Storybook's `Foundations/System/Responsive properties`
 * stories (styleguide's `ResponsiveProperties.stories.tsx`), rendered inline
 * with the same props and the same default story args.
 */
import { Box, FlexBox } from '@skillsoft/gamut';

import { GamutExample } from '../GamutExample';

const storyArgs = {
  center: true,
  height: '500px',
  width: 1,
} as const;

export const MediaQueries = () => (
  <GamutExample>
    <FlexBox {...storyArgs}>
      <Box
        bg={{ _: 'surface-brand-subtle', md: 'surface-warning' }}
        border={1}
        borderRadius="md"
        p={16}
      >
        My background color will change at the medium media-query breakpoint.
      </Box>
    </FlexBox>
  </GamutExample>
);

export const ContainerQueries = () => (
  <GamutExample>
    <FlexBox containerType="inline-size" {...storyArgs}>
      <Box
        bg={{ _: 'surface-brand-subtle', c_md: 'surface-warning' }}
        border={1}
        borderRadius="md"
        p={16}
      >
        My background color will change at the medium container-query
        breakpoint.
      </Box>
    </FlexBox>
  </GamutExample>
);

export const CombinedQueries = () => (
  <GamutExample>
    <FlexBox containerType="inline-size" {...storyArgs}>
      <Box
        bg={{
          _: 'surface-default',
          md: 'action-disabled',
          c_lg: 'action-primary',
        }}
        border={1}
        borderRadius="md"
        color={{ _: 'text-default', c_lg: 'text-inverse' }}
        p={16}
      >
        My background color will change at the medium media-query breakpoint and
        at the large container-query breakpoint.
      </Box>
    </FlexBox>
  </GamutExample>
);
