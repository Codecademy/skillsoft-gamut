import react from '@astrojs/react';
import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';
import starlightSidebarTopics from 'starlight-sidebar-topics';

// Five top-level sections: Getting started, Foundations, Components, Patterns and
// Content. Each Foundations token area is one topic whose Overview, Usage and
// Tokens tabs are separate pages (src/lib/topicTabs.ts); the sidebar lists
// only each topic's Overview. Patterns catalogs reusable multi-component
// compositions, one level up from Components' single-component reference.
// Each top-level section is its own sidebar topic (starlight-sidebar-topics),
// so its sidebar replaces the others instead of all of them being stacked in
// one long list.

// TODO: remove base once DNS for gamut.skillsoft.com is live

// GitHub Pages serves this repo from a subpath, so CI builds are mounted under
// a prefix while local builds stay root-served.
const BASE = process.env.CI ? '/skillsoft-gamut' : '/';

// Astro prefixes the asset URLs it emits and Starlight prefixes the links it
// generates (sidebar, nav, search), but neither touches hrefs authored by hand
// in page content — those stay root-relative and 404 under a subpath. This
// closes that gap. It only sees markdown/MDX content, never component output or
// Starlight's own UI, so it cannot double-prefix what those already handled.
function rehypeBaseUrls() {
  // Empty when BASE is '/', which makes every rewrite below a no-op.
  const prefix = BASE.replace(/\/$/, '');

  const withBase = (value) => {
    if (!prefix || typeof value !== 'string') return value;
    // Leave external, protocol-relative, anchor and already-prefixed URLs be.
    if (!value.startsWith('/') || value.startsWith('//')) return value;
    if (value === prefix || value.startsWith(`${prefix}/`)) return value;
    return prefix + value;
  };

  const srcTags = new Set(['img', 'iframe', 'source', 'video', 'audio']);

  const walk = (node) => {
    if (node.type === 'element' && node.properties) {
      const { properties: props, tagName } = node;
      if (tagName === 'a' && typeof props.href === 'string') {
        props.href = withBase(props.href);
      }
      if (srcTags.has(tagName) && typeof props.src === 'string') {
        props.src = withBase(props.src);
      }
    }
    node.children?.forEach(walk);
  };

  return (tree, file) => {
    walk(tree);
    // Splash hero actions live in frontmatter, which is not part of the content
    // tree, so they have to be reached through Astro's frontmatter handle.
    const actions = file?.data?.astro?.frontmatter?.hero?.actions;
    if (Array.isArray(actions)) {
      for (const action of actions) action.link = withBase(action.link);
    }
  };
}

// A browser can break a line at a hyphen, which splits a name such as
// `border-default` in two. This marks the names short enough to fit on one line
// of a phone, and gamut-theme.css keeps those whole. Tables are left alone,
// because a column that can't shrink makes the table scroll sideways. So are
// headings, whose larger text can make even a short name wider than a phone.
const SHORT_CODE_LENGTH = 30;
const BREAKABLE_CODE_PARENTS = ['pre', 'table', 'h2', 'h3', 'h4'];

function rehypeShortCode() {
  const walk = (node) => {
    if (BREAKABLE_CODE_PARENTS.includes(node.tagName)) return;
    if (node.tagName === 'code') {
      const text = node.children.map((child) => child.value ?? '').join('');
      if (text.length <= SHORT_CODE_LENGTH && !text.includes(' ')) {
        node.properties = {
          ...node.properties,
          className: [...(node.properties?.className ?? []), 'short-code'],
        };
      }
      return;
    }
    node.children?.forEach(walk);
  };
  return walk;
}

export default defineConfig({
  site: 'https://codecademy.github.io',
  base: BASE,
  markdown: {
    rehypePlugins: [rehypeBaseUrls, rehypeShortCode],
  },
  server: {
    port: 3333,
  },
  vite: {
    ssr: {
      // CommonJS modules imported with named imports inside @skillsoft/gamut.
      // Vite must bundle (rather than externalize) them during dev SSR to
      // generate the named-export interop; without this the dev server fails
      // with "[vite] Named export '…' not found".
      noExternal: ['react-use'],
    },
    // The build renders pages in its own environment, which needs the same.
    environments: {
      prerender: { resolve: { noExternal: ['react-use'] } },
    },
  },
  integrations: [
    react(),
    starlight({
      title: 'Gamut',
      description: "Codecademy's design system for the web",
      social: [
        {
          icon: 'github',
          label: 'GitHub',
          href: 'https://github.com/Codecademy/skillsoft-gamut',
        },
      ],
      editLink: {
        baseUrl:
          'https://github.com/Codecademy/skillsoft-gamut/edit/main/packages/gamut-docs/',
      },
      // OPEN QUESTION (resolve before the site is published): gamut-theme.css
      // loads the Skillsoft Text, Skillsoft Sans, Roboto and Roboto Mono web
      // fonts from https://www.codecademy.com/gamut/, the same files
      // gamut-styles serves to consumers. Confirm the font license allows
      // these to be served from a public docs site. If it doesn't, remove the
      // @font-face block and the --sl-font variables in gamut-theme.css to
      // fall back to Starlight's font stack.
      components: {
        // Adds the tab bar under the title on a topic tab page.
        PageTitle: './src/components/overrides/PageTitle.astro',
      },
      // Topic tabs: the tab bar's data, the sidebar highlight and Previous
      // and Next. Runs after starlight-sidebar-topics' own middleware.
      routeMiddleware: './src/routeData.ts',
      customCss: [
        '@skillsoft/gamut-styles/tokens/gamut.css',
        './src/styles/gamut-theme.css',
      ],
      plugins: [
        starlightSidebarTopics(
          [
            {
              label: 'Getting started',
              icon: 'rocket',
              link: '/getting-started/installation/',
              items: [
                {
                  autogenerate: {
                    directory: 'getting-started',
                    collapsed: true,
                  },
                },
              ],
            },
            {
              label: 'Foundations',
              // Lets a topic's Usage and Tokens pages, which aren't in the
              // sidebar, find this section (see the `topics` option below).
              id: 'foundations',
              icon: 'information',
              link: '/foundations/design-tokens/',
              // Groups need explicit labels: `autogenerate` labels a nested
              // group with its raw directory name.
              items: [
                {
                  label: 'Design tokens',
                  collapsed: true,
                  items: [
                    // The hub pages, in reading order.
                    { slug: 'foundations/design-tokens', label: 'Overview' },
                    { slug: 'foundations/design-tokens/themes' },
                    { slug: 'foundations/design-tokens/all-tokens' },
                    // Then one entry per token area, alphabetical. A topic
                    // lists only its Overview; its Usage and Tokens tabs share
                    // this sidebar through the `topics` option below. The
                    // class draws the divider above the first entry
                    // (gamut-theme.css).
                    {
                      slug: 'foundations/border-radius',
                      attrs: { class: 'sidebar-group-start' },
                    },
                    { slug: 'foundations/color' },
                    { slug: 'foundations/elevation' },
                    { slug: 'foundations/layout' },
                    { slug: 'foundations/motion' },
                    { slug: 'foundations/space' },
                    { slug: 'foundations/typography' },
                  ],
                },
                {
                  // Applying tokens in code, and the lint that flags raw values.
                  // System props goes one level deeper than the rule elsewhere
                  // (bucket > family > page): Prop groups is a group of its own.
                  label: 'Styling',
                  collapsed: true,
                  items: [
                    { slug: 'foundations/eslint-rules' },
                    { slug: 'foundations/style-helpers' },
                    {
                      label: 'System props',
                      collapsed: true,
                      items: [
                        { slug: 'foundations/system-props' },
                        {
                          label: 'Prop groups',
                          collapsed: true,
                          items: [
                            {
                              autogenerate: {
                                directory:
                                  'foundations/system-props/prop-groups',
                                collapsed: true,
                              },
                            },
                          ],
                        },
                        {
                          slug: 'foundations/system-props/compose-and-variants',
                        },
                        { slug: 'foundations/system-props/logical-properties' },
                        {
                          slug: 'foundations/system-props/responsive-properties',
                        },
                      ],
                    },
                  ],
                },
                {
                  label: 'Assets',
                  collapsed: true,
                  items: [
                    {
                      label: 'Icons',
                      collapsed: true,
                      items: [
                        {
                          autogenerate: {
                            directory: 'foundations/assets/icons',
                            collapsed: true,
                          },
                        },
                      ],
                    },
                    { slug: 'foundations/assets/illustrations' },
                    { slug: 'foundations/assets/patterns' },
                  ],
                },
                {
                  label: 'AI tools',
                  collapsed: true,
                  // The Gamut plugin is the only AI tool, so its pages sit
                  // directly in the group. Nest them in a Gamut plugin group
                  // again when a second tool arrives.
                  items: [
                    {
                      autogenerate: {
                        directory: 'foundations/Tooling/gamut-plugin',
                        collapsed: true,
                      },
                    },
                  ],
                },
              ],
            },
            {
              label: 'Components',
              // Lets GridForm's Usage and Reference tabs find this section.
              id: 'components',
              icon: 'puzzle',
              link: '/components/',
              items: [
                {
                  label: 'Overview',
                  slug: 'components',
                },
                {
                  label: 'Actions',
                  collapsed: true,
                  items: [
                    {
                      autogenerate: {
                        directory: 'components/actions',
                        collapsed: true,
                      },
                    },
                  ],
                },
                {
                  label: 'Containers',
                  collapsed: true,
                  items: [
                    {
                      autogenerate: {
                        directory: 'components/containers',
                        collapsed: true,
                      },
                    },
                  ],
                },
                {
                  label: 'Data display',
                  collapsed: true,
                  items: [
                    { slug: 'components/data-display' },
                    { slug: 'components/data-display/bar-chart' },
                    { slug: 'components/data-display/data-list' },
                    { slug: 'components/data-display/data-table' },
                    {
                      label: 'List',
                      collapsed: true,
                      items: [
                        {
                          autogenerate: {
                            directory: 'components/data-display/List',
                            collapsed: true,
                          },
                        },
                      ],
                    },
                    { slug: 'components/data-display/markdown' },
                  ],
                },
                {
                  label: 'Feedback',
                  collapsed: true,
                  items: [
                    {
                      autogenerate: {
                        directory: 'components/feedback',
                        collapsed: true,
                      },
                    },
                  ],
                },
                {
                  label: 'Inputs & forms',
                  collapsed: true,
                  // Listed by hand so GridForm, a topic split into tabs, shows
                  // once; its Usage and Reference tabs share this sidebar
                  // through the `topics` option below.
                  items: [
                    { slug: 'components/inputs-and-forms' },
                    { slug: 'components/inputs-and-forms/checkbox' },
                    {
                      label: 'ConnectedForm',
                      collapsed: true,
                      items: [
                        {
                          autogenerate: {
                            directory:
                              'components/inputs-and-forms/ConnectedForm',
                            collapsed: true,
                          },
                        },
                      ],
                    },
                    { slug: 'components/inputs-and-forms/date-picker' },
                    {
                      label: 'Form',
                      collapsed: true,
                      items: [
                        {
                          autogenerate: {
                            directory: 'components/inputs-and-forms/Form',
                            collapsed: true,
                          },
                        },
                      ],
                    },
                    { slug: 'components/inputs-and-forms/gridform' },
                    { slug: 'components/inputs-and-forms/input' },
                    { slug: 'components/inputs-and-forms/radio' },
                    { slug: 'components/inputs-and-forms/select' },
                    { slug: 'components/inputs-and-forms/select-dropdown' },
                    { slug: 'components/inputs-and-forms/text-area' },
                  ],
                },
                {
                  label: 'Media',
                  collapsed: true,
                  items: [
                    {
                      autogenerate: {
                        directory: 'components/media',
                        collapsed: true,
                      },
                    },
                  ],
                },
                {
                  label: 'Navigation',
                  collapsed: true,
                  items: [
                    {
                      autogenerate: {
                        directory: 'components/navigation',
                        collapsed: true,
                      },
                    },
                  ],
                },
                {
                  label: 'Overlays',
                  collapsed: true,
                  items: [
                    {
                      autogenerate: {
                        directory: 'components/overlays',
                        collapsed: true,
                      },
                    },
                  ],
                },
                {
                  label: 'Status',
                  collapsed: true,
                  items: [
                    {
                      autogenerate: {
                        directory: 'components/status',
                        collapsed: true,
                      },
                    },
                  ],
                },
                {
                  label: 'Typography',
                  collapsed: true,
                  items: [
                    {
                      autogenerate: {
                        directory: 'components/typography',
                        collapsed: true,
                      },
                    },
                  ],
                },
                {
                  label: 'Utilities',
                  collapsed: true,
                  items: [
                    {
                      autogenerate: {
                        directory: 'components/utilities',
                        collapsed: true,
                      },
                    },
                  ],
                },
              ],
            },
            {
              label: 'Patterns',
              icon: 'bars',
              link: '/patterns/',
              items: [
                { autogenerate: { directory: 'patterns', collapsed: true } },
              ],
            },
            {
              label: 'Content',
              icon: 'pencil',
              link: '/content/voice-and-tone/',
              items: [
                { slug: 'content/voice-and-tone' },
                {
                  // See the note above `Design tokens` in Foundations for why
                  // this needs an explicit label instead of a bare autogenerate.
                  label: 'Writing UX copy',
                  collapsed: true,
                  items: [
                    { slug: 'content/writing-ux-copy' },
                    {
                      slug: 'content/writing-ux-copy/accessibility-guidelines',
                    },
                    {
                      label: 'Component guidelines',
                      collapsed: true,
                      items: [
                        {
                          autogenerate: {
                            directory:
                              'content/writing-ux-copy/component-guidelines',
                            collapsed: true,
                          },
                        },
                      ],
                    },
                    {
                      slug: 'content/writing-ux-copy/diy-ux-writing-in-8-steps',
                    },
                  ],
                },
              ],
            },
          ],
          {
            // The splash-template homepage has no topic of its own.
            exclude: ['/'],
            // A topic's other tabs aren't listed in the sidebar, so they're
            // assigned to their section here.
            topics: {
              foundations: ['/foundations/**'],
              components: ['/components/**'],
            },
          }
        ),
      ],
    }),
  ],
});
