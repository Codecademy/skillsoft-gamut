declare namespace App {
  interface Locals {
    /** Set by `src/routeData.ts` on a topic tab page. */
    topicTabs?: import('./lib/topicTabs').TopicTabsData;
  }
}
