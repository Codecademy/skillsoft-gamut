import { MiniDeleteIcon } from '@skillsoft/gamut-icons';
import type { Colors } from '@skillsoft/gamut-styles';
import { Background, theme } from '@skillsoft/gamut-styles';
import type * as React from 'react';

import { FlexBox } from '../Box';
import { IconButton } from '../Button';
import { Drawer } from '../Drawer';
import { Overlay } from '../Overlay';
import { Text } from '../Typography';
import type { WithChildrenProp } from '../utils';

export interface FlyoutProps extends WithChildrenProp {
  /**
   * Accessibility label for the close button.
   */
  closeLabel: string;

  /**
   * Whether the flyout should be open.
   */
  expanded?: boolean;

  /**
   * Called by the Flyout to close itself.
   */
  onClose: () => void;

  /**
   * Which direction of the screen this flies out from.
   */
  openFrom?: 'start' | 'end';

  /**
   * Contents for a top-left h1.
   */
  title: React.ReactNode;
  bg?: Colors;
}

export const Flyout: React.FC<FlyoutProps> = ({
  bg = 'surface-raised',
  children,
  closeLabel = 'Close',
  expanded,
  openFrom = 'start',
  onClose,
  title,
}) => {
  return (
    <Overlay
      clickOutsideCloses
      escapeCloses
      isOpen={expanded}
      shroud
      onRequestClose={onClose}
    >
      <Background bg={bg}>
        <Drawer
          alignContentContainer={openFrom === 'start' ? 'end' : 'start'}
          bottom={0}
          display="flex"
          expanded={expanded}
          flexDirection={openFrom === 'start' ? 'row' : 'row-reverse'}
          position="fixed"
          top={0}
          {...{ [openFrom === 'start' ? 'left' : 'right']: 0 }}
          /* The panel sits flush to its screen edge, so only the inner corners round. */
          {...(openFrom === 'start'
            ? {
                borderBottomRightRadius: theme.borderRadii.xl,
                borderTopRightRadius: theme.borderRadii.xl,
              }
            : {
                borderBottomLeftRadius: theme.borderRadii.xl,
                borderTopLeftRadius: theme.borderRadii.xl,
              })}
          /* Design's map: a `border-subtle` inner edge. */
          {...{
            [openFrom === 'start'
              ? 'borderRight'
              : 'borderLeft']: `1px solid ${theme.colors['border-subtle']}`,
          }}
        >
          <FlexBox
            alignItems="center"
            justifyContent="space-between"
            maxWidth="100%"
            mb={8}
            ml={16}
            mt={24}
          >
            <Text as="h1" variant="title-sm">
              {title}
            </Text>
            <IconButton
              aria-label={closeLabel}
              icon={MiniDeleteIcon}
              mx={16}
              tip={closeLabel}
              tipProps={{
                alignment: 'bottom-center',
                placement: 'floating',
              }}
              onClick={onClose}
            />
          </FlexBox>
          {children}
        </Drawer>
      </Background>
    </Overlay>
  );
};
