import styled from '@emotion/styled';
import { MiniDeleteIcon } from '@skillsoft/gamut-icons';
import { system } from '@skillsoft/gamut-styles';
import type { StyleProps } from '@skillsoft/variance';
import type { ReactNode } from 'react';
import type * as React from 'react';
import { useMemo } from 'react';

import { Box, FlexBox } from '../Box';
import { IconButton } from '../Button/IconButton';
import { PatternBackdrop } from '../PatternBackdrop/PatternBackdrop';
import { Text } from '../Typography';
import type { WithChildrenProp } from '../utils';
import { raisedShadow } from '../utils/elevation';

const layoutVariants = system.variant({
  prop: 'layout',
  defaultVariant: 'message',
  variants: {
    message: {
      minHeight: '80px',
      gridTemplateAreas: `'message message close'`,
    },
    'icon-message': {
      gridTemplateAreas: `'icon message close'`,
      minHeight: '104px',
    },
    'title-message': {
      minHeight: '104px',
      gridTemplateAreas: `'message message close'`,
    },
  },
});

const ToastContainer = styled(PatternBackdrop)<
  StyleProps<typeof layoutVariants>
>(
  system.css({
    display: 'grid',
    width: 360,
    py: 12,
    px: 16,
    pr: 12,
    columnGap: 12,
    gridTemplateColumns: '4rem 1fr 2rem',
    borderRadius: 'lg',
  }),
  /* A toast floats over unknown content: a hairline plus the raised shadow. */
  raisedShadow,
  layoutVariants
);

const IconContainer = styled(FlexBox)(
  system.css({
    alignSelf: 'center',
    width: 64,
    height: 64,
    gridArea: 'icon',
    backgroundSize: 'contain',
  })
);

export interface ToastProps extends WithChildrenProp {
  title?: ReactNode;
  icon?: ReactNode;
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({
  title,
  children,
  icon,
  onClose,
}) => {
  const layoutType = useMemo(() => {
    if (icon) return 'icon-message';
    if (title) return 'title-message';
    return 'message';
  }, [title, icon]);

  const renderIcon = () => {
    if (!icon) return null;
    if (typeof icon === 'string') {
      return (
        <IconContainer
          backgroundImage={`url(${icon})`}
          borderRadius="full"
          gridArea="icon"
        />
      );
    }
    return (
      <IconContainer center gridArea="icon">
        {icon}
      </IconContainer>
    );
  };

  return (
    <ToastContainer aria-live="polite" layout={layoutType} role="status">
      {renderIcon()}
      <Box gridArea="message" py={4}>
        {title && (
          <Text fontWeight="title" mb={4} variant="p-base">
            {title}
          </Text>
        )}
        <Text as="div" variant="p-small">
          {children}
        </Text>
      </Box>
      <IconButton
        alignSelf="start"
        icon={MiniDeleteIcon}
        size="sm"
        tip="Dismiss Toast"
        tipProps={{ placement: 'floating' }}
        variant="secondary"
        onClick={onClose}
      />
    </ToastContainer>
  );
};
