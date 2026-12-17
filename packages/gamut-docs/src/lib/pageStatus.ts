/*
 * A component page's status, set in frontmatter and shown under the title
 * (src/components/overrides/PageTitle.astro).
 *
 * - Current: stable, recommended for use
 * - Updating: in progress, the API may change
 * - Deprecated: still supported but slated for deletion; don't use it for new work
 * - Static: reference material, no active development
 */
export const PAGE_STATUSES = [
  'Current',
  'Updating',
  'Deprecated',
  'Static',
] as const;

export type PageStatus = (typeof PAGE_STATUSES)[number];
