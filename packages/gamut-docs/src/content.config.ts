import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';
import { defineCollection, z } from 'astro:content';

import { PAGE_STATUSES } from './lib/pageStatus';
import { TOPIC_TABS } from './lib/topicTabs';

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        /**
         * Which tab of a topic this page is. A topic is a folder: its
         * `index` page is the Overview tab, and its `usage` and `tokens`
         * pages are the other tabs. See `src/lib/topicTabs.ts`.
         */
        tab: z.enum(TOPIC_TABS).optional(),
        /**
         * The component's state, shown under the page title with `source`.
         * On a topic, the Overview's value shows on every tab.
         */
        status: z.enum(PAGE_STATUSES).optional(),
        /** The component's source on GitHub, linked next to `status`. */
        source: z.string().url().optional(),
      }),
    }),
  }),
};
