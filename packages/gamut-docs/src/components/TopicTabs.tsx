/*
 * The tab bar under a topic's heading: Gamut's `TabNav`, one `TabNavLink`
 * per tab page. Rendered on the server with no client directive, so it ships
 * as plain links plus Emotion's CSS.
 *
 * As in `GamutExample`, the theme goes through Emotion's `ThemeProvider`
 * rather than `GamutProvider`, whose global reset would restyle Starlight.
 * Unlike `GamutExample`, the bar follows the site's color mode: the `.topic-tabs`
 * rule in `gamut-theme.css` points the color roles it uses at Starlight's own
 * color variables, which already switch with the Dark, Light and Auto picker.
 *
 * `TabNavLink` defaults `role` to `button`, so every tab passes `role="link"`.
 */
import type { CSSObject } from '@emotion/react';
import { ThemeProvider } from '@emotion/react';
import styled from '@emotion/styled';
import { TabNav, TabNavLink } from '@skillsoft/gamut';
import { gamutTheme } from '@skillsoft/gamut-styles';

import type { TopicTabsData } from '../lib/topicTabs';

const Scope = styled.div(
  ...(Object.values(gamutTheme._variables) as CSSObject[])
);

export const TopicTabs = ({ topic, tabs }: TopicTabsData) => (
  <ThemeProvider theme={gamutTheme}>
    <Scope className="topic-tabs not-content">
      <TabNav aria-label={topic}>
        {tabs.map((tab) => (
          <TabNavLink
            aria-current={tab.isCurrent ? 'page' : undefined}
            href={tab.href}
            key={tab.tab}
            role="link"
            selected={tab.isCurrent}
          >
            {tab.label}
          </TabNavLink>
        ))}
      </TabNav>
    </Scope>
  </ThemeProvider>
);
