/*
 * Starlight route middleware for topic tabs (see `src/lib/topicTabs.ts`).
 *
 * It runs after `starlight-sidebar-topics`' own middleware, so the sidebar is
 * already narrowed to the current section. On a topic tab it:
 *
 * - puts the tab bar's data on `Astro.locals.topicTabs` for the `PageTitle`
 *   override to render
 * - marks the topic's Overview link in the sidebar, since the Usage and
 *   Tokens pages aren't listed there
 * - points Previous and Next through the tabs: Overview, Usage, Tokens, then
 *   the next sidebar entry. A page's own `prev` or `next` frontmatter wins.
 *
 * On every page, a Previous link into a topic from outside it opens the
 * topic's last tab, so Previous retraces the path Next took. A Previous or
 * Next link that still opens a topic's Overview reads "<Topic>: Overview",
 * like the links to its other tabs. The Overview keeps the topic's name as
 * its title everywhere else.
 */
import {
  defineRouteMiddleware,
  type StarlightRouteData,
} from '@astrojs/starlight/route-data';
import { getCollection } from 'astro:content';

import {
  getTopicTabs,
  hrefFromId,
  TOPIC_TAB_LABELS,
  type TopicTabLink,
} from './lib/topicTabs';

// Imported rather than read from `App.Locals`, which only knows Starlight's
// types once Astro has generated `.astro/types.d.ts`.
type SidebarEntry = StarlightRouteData['sidebar'][number];
type SidebarLink = Extract<SidebarEntry, { type: 'link' }>;

// Uncollapses every group on the way to `target`. Returns whether it was found.
const openGroupsAround = (
  entries: SidebarEntry[],
  target: SidebarLink
): boolean =>
  entries.some((entry) => {
    if (entry.type === 'link') return entry === target;
    if (!openGroupsAround(entry.entries, target)) return false;
    entry.collapsed = false;
    return true;
  });

const flatten = (entries: SidebarEntry[]): SidebarLink[] =>
  entries.flatMap((entry) =>
    entry.type === 'link' ? [entry] : flatten(entry.entries)
  );

const samePath = (a: string, b: string) =>
  a.replace(/\/$/, '') === b.replace(/\/$/, '');

type DocsEntries = Awaited<ReturnType<typeof getCollection<'docs'>>>;

let allEntries: Promise<DocsEntries>;

const toLink = (tab: TopicTabLink): SidebarLink => ({
  type: 'link',
  label: tab.title,
  href: tab.href,
  isCurrent: false,
  badge: undefined,
  attrs: {},
});

const findOverview = (href: string, entries: DocsEntries, base: string) =>
  entries.find(
    (entry) =>
      entry.data.tab === 'overview' &&
      samePath(hrefFromId(entry.id, base), href)
  );

// Starlight's Previous link is the sidebar entry before this page. When that
// entry is a topic, it lists only the Overview, but Next reached this page
// from the topic's last tab, so Previous goes back there.
const toLastTab = (
  link: SidebarLink | undefined,
  entries: DocsEntries,
  base: string
): SidebarLink | undefined => {
  if (!link) return link;
  const overview = findOverview(link.href, entries, base);
  if (!overview) return link;
  const tabs = getTopicTabs(overview, entries, base)?.tabs ?? [];
  return tabs.length > 1 ? toLink(tabs[tabs.length - 1]) : link;
};

// A copy of `link` labeled "<Topic>: Overview" when it opens a topic's
// Overview. It's a copy because Starlight's pagination links can be the
// sidebar's own link objects.
const labelOverview = (
  link: SidebarLink | undefined,
  entries: DocsEntries,
  base: string
): SidebarLink | undefined => {
  if (!link) return link;
  const overview = findOverview(link.href, entries, base);
  if (!overview) return link;
  return {
    ...link,
    label: `${overview.data.title}: ${TOPIC_TAB_LABELS.overview}`,
  };
};

export const onRequest = defineRouteMiddleware(async (context) => {
  const route = context.locals.starlightRoute;
  const base = import.meta.env.BASE_URL;
  allEntries ??= getCollection('docs');
  const entries = await allEntries;

  // Before `addTopicTabs`, which replaces Previous on a topic's own tabs.
  if (route.entry.data.prev === undefined) {
    route.pagination.prev = toLastTab(route.pagination.prev, entries, base);
  }

  addTopicTabs(context.locals, entries, base);

  route.pagination.prev = labelOverview(route.pagination.prev, entries, base);
  route.pagination.next = labelOverview(route.pagination.next, entries, base);
});

const addTopicTabs = (
  locals: App.Locals,
  entries: DocsEntries,
  base: string
) => {
  const route = locals.starlightRoute;
  const topicTabs = getTopicTabs(route.entry, entries, base);
  if (!topicTabs) return;

  locals.topicTabs = topicTabs;

  const links = flatten(route.sidebar);
  const overviewIndex = links.findIndex((link) =>
    samePath(link.href, topicTabs.overviewHref)
  );
  const overviewLink = links[overviewIndex];

  // Highlight the topic on every tab. The Overview page is already current;
  // on the other tabs the link isn't the current page, so it gets
  // `aria-current="true"` (the current item in a set) instead of "page".
  if (overviewLink && !overviewLink.isCurrent) {
    overviewLink.attrs = { ...overviewLink.attrs, 'aria-current': 'true' };
    // Sidebar groups start collapsed, and Starlight opens only the groups
    // that hold the current page, so open the ones that hold the topic.
    openGroupsAround(route.sidebar, overviewLink);
  }

  const { tabs } = topicTabs;
  const index = tabs.findIndex((tab) => tab.isCurrent);

  const { prev, next } = route.entry.data;
  if (prev === undefined && index > 0) {
    route.pagination.prev = toLink(tabs[index - 1]);
  }
  if (next === undefined) {
    if (index < tabs.length - 1) {
      route.pagination.next = toLink(tabs[index + 1]);
    } else if (index > 0) {
      // The last tab continues to whatever follows the topic in the sidebar.
      route.pagination.next =
        overviewIndex > -1 ? links[overviewIndex + 1] : undefined;
    }
  }
};
