/*
 * Gamut's `DataTable` in a `surface-default` section on a `surface-sunken` page.
 * The section is a `Background`, or a plain `Box`, which leaves
 * `surface-current`, and so the table's header, on the page's color. The page
 * can't be `surface-default` too, or the two would look the same.
 *
 * Rendered on the server as static HTML, with the theme from Emotion's
 * `ThemeProvider`, for the reasons in `GamutExample`. `Background` paints a
 * palette color, which can't change with the site's mode, so this is drawn in
 * both modes, and `SiteModeRoles` in `DoDont` hides one.
 */
import type { CSSObject } from '@emotion/react';
import { ThemeProvider } from '@emotion/react';
import styled from '@emotion/styled';
import { Box, DataTable, Text } from '@skillsoft/gamut';
import { Background, ColorMode, gamutTheme } from '@skillsoft/gamut-styles';

const Scope = styled.div(
  ...(Object.values(gamutTheme._variables) as CSSObject[]),
  {
    /* The section, so its corners are the radius scale's `xl`. */
    '& > div > div': { borderRadius: 'var(--example-radius-xl)' },
  }
);

const lessons = [
  { name: 'Read a table', finished: 'Monday' },
  { name: 'Filter rows', finished: 'Tuesday' },
  { name: 'Join tables', finished: 'Friday' },
];

export const FinishedLessons = ({
  section: Section = Background,
}: {
  section?: typeof Background | typeof Box;
}) => (
  <ThemeProvider theme={gamutTheme}>
    {(['light', 'dark'] as const).map((mode) => (
      <Scope data-site-mode={mode} key={mode}>
        <ColorMode bg="surface-sunken" mode={mode}>
          <Section bg="surface-default" color="text-default" p={12}>
            <Text as="p" fontWeight="bold" mb={12}>
              You finished 3 lessons this week
            </Text>
            <DataTable
              columns={[
                { header: 'Lesson', key: 'name', fill: true },
                { header: 'Finished', key: 'finished', size: 'sm' },
              ]}
              disableContainerQuery
              id={`finished-${
                Section === Background ? 'background' : 'box'
              }-${mode}`}
              idKey="name"
              rows={lessons}
              scrollable={false}
            />
          </Section>
        </ColorMode>
      </Scope>
    ))}
  </ThemeProvider>
);

/* MDX can't pass a component from one framework to another as a prop. */
export const FinishedLessonsInBox = () => <FinishedLessons section={Box} />;
