/*
 * Topic tabs: one topic split across several pages, one per content type.
 *
 * A topic is a folder of pages that each set `tab` in frontmatter:
 *
 *   foundations/color/index.mdx    tab: overview   /foundations/color/
 *   foundations/color/usage.mdx    tab: usage      /foundations/color/usage/
 *   foundations/color/tokens.mdx   tab: tokens     /foundations/color/tokens/
 *
 * The Overview page is the topic's landing page and the only one listed in
 * the sidebar. Its `title` is the topic's name, shown as the heading on every
 * tab. The other tabs title themselves "<Topic>: <Tab>" (for example
 * "Color: Usage"), which is what search results and the browser tab show.
 * A tab with no page is left out of the bar.
 *
 * A component split by doc type uses the same frame, with a Reference tab
 * for its API in place of Tokens (for example GridForm).
 *
 * `src/routeData.ts` uses these helpers to add the tab bar, keep the topic
 * highlighted in the sidebar on every tab, and point Previous and Next
 * through the tabs.
 */

import type { PageStatus } from './pageStatus';

export const TOPIC_TABS = ['overview', 'usage', 'tokens', 'reference'] as const;

export type TopicTab = (typeof TOPIC_TABS)[number];

export const TOPIC_TAB_LABELS: Record<TopicTab, string> = {
  overview: 'Overview',
  usage: 'Usage',
  tokens: 'Tokens',
  reference: 'Reference',
};

export interface TopicTabLink {
  tab: TopicTab;
  label: string;
  /** The tab page's title, such as "Color: Usage". */
  title: string;
  href: string;
  isCurrent: boolean;
}

export interface TopicTabsData {
  /** The topic's name: its Overview page's title. */
  topic: string;
  /** The Overview page's URL, which the sidebar links to. */
  overviewHref: string;
  /** The Overview's `status` and `source`, shown on every tab. */
  status?: PageStatus;
  source?: string;
  tabs: TopicTabLink[];
}

interface TabEntry {
  id: string;
  data: { title: string; tab?: TopicTab; status?: PageStatus; source?: string };
}

/** The folder a topic page belongs to: its own id for the Overview. */
const topicFolder = (entry: TabEntry) =>
  entry.data.tab === 'overview'
    ? entry.id
    : entry.id.split('/').slice(0, -1).join('/');

/** A page's URL from its collection id, with the site's base prefixed. */
export const hrefFromId = (id: string, base: string) =>
  `${base.replace(/\/$/, '')}/${id}/`;

/**
 * The tab bar for `current`, or `undefined` when the page isn't a topic tab.
 * Throws when a topic has a tab page but no Overview, since the heading and
 * the sidebar both come from the Overview.
 */
export const getTopicTabs = (
  current: TabEntry,
  entries: TabEntry[],
  base: string
): TopicTabsData | undefined => {
  if (!current.data.tab) return undefined;

  const folder = topicFolder(current);
  const pages = entries.filter(
    (entry) => entry.data.tab && topicFolder(entry) === folder
  );
  const overview = pages.find((entry) => entry.data.tab === 'overview');

  if (!overview) {
    throw new Error(
      `"${current.id}" sets \`tab: ${current.data.tab}\`, but its topic has no Overview. Add \`${folder}/index.mdx\` with \`tab: overview\`.`
    );
  }

  const tabs = TOPIC_TABS.flatMap((tab) => {
    const page = pages.find((entry) => entry.data.tab === tab);
    if (!page) return [];
    return [
      {
        tab,
        label: TOPIC_TAB_LABELS[tab],
        title: page.data.title,
        href: hrefFromId(page.id, base),
        isCurrent: page.id === current.id,
      },
    ];
  });

  return {
    topic: overview.data.title,
    overviewHref: hrefFromId(overview.id, base),
    status: overview.data.status,
    source: overview.data.source,
    tabs,
  };
};
