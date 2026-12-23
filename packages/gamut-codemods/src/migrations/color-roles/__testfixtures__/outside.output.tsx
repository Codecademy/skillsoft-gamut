import { Button } from '@mui/material';
import { Box, Text } from '@skillsoft/gamut';
import { css } from '@skillsoft/gamut-styles';
import { css as emotionCss } from '@emotion/react';
import { Panel } from './Panel';

/* Not Gamut: CSS colors and another library's props stay as they are. */
export const Plain = () => (
  <>
    <div style={{ color: 'white', borderColor: 'red' }}>x</div>
    <svg color="white" />
    <Button color="primary">MUI</Button>
    <Box style={{ color: 'white' }} bg="action-primary" />
  </>
);
export const raw = emotionCss({ color: 'navy' });

/* A local component: its Gamut-only props change; `color` only warns. */
export const Wrapped = () => <Panel bg="surface-default" color="text" />;

/* A free-standing object: the same split. */
export const tokens = { bg: 'surface-default', color: 'text' };

/* Gamut's own helpers and components change. */
export const styles = css({ color: 'text-default' });
export const Chart = () => <Text color="text-default" />;
