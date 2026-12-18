import { Tab, TabList, TabPanel, TabPanels, Tabs } from '@skillsoft/gamut';
import {
  Controls,
  Description,
  DocsContext,
  Primary,
  Stories,
  Subtitle,
  Title,
  useOf,
} from '@storybook/addon-docs/blocks';
import { useContext } from 'react';

import { isSystemPropCategory } from '../../systemProps';

/*
 * The stories the `Stories` block would show: those that pass the docs
 * filter (which drops tags like `test-only`) and, when any story has the
 * `autodocs` tag, only those.
 */
const useDocsStories = () => {
  const { componentStories, getStoryContext, projectAnnotations } =
    useContext(DocsContext);
  const filter = projectAnnotations.parameters?.docs?.stories?.filter;
  const stories = componentStories().filter(
    (story) => !filter || filter(story, getStoryContext(story))
  );
  return stories.some((story) => story.tags.includes('autodocs'))
    ? stories.filter((story) => story.tags.includes('autodocs'))
    : stories;
};

/**
 * Storybook's default autodocs page, with system props moved out of the main
 * props table into their own tab, and the primary story shown only at the top
 * instead of again under Stories.
 *
 * Set `parameters.docs.propsTable: false` on a meta to leave out the props
 * table, e.g. when several story files document one component and only one
 * of them should show it.
 */
export const DocsPage: React.FC = () => {
  const { preparedMeta } = useOf('meta', ['meta']);
  const isSingleStory = useDocsStories().length === 1;
  const showPropsTable = preparedMeta.parameters.docs?.propsTable !== false;
  const systemProps = Object.entries(preparedMeta.argTypes)
    .filter(([, argType]) => isSystemPropCategory(argType.table?.category))
    .map(([name]) => name);

  return (
    <>
      <Title />
      <Subtitle />
      <Description of="meta" />
      {isSingleStory && <Description of="story" />}
      <Primary />
      {showPropsTable ? (
        systemProps.length > 0 ? (
          <Tabs defaultSelectedKey="props">
            <TabList aria-label="Props">
              <Tab id="props">Props</Tab>
              <Tab id="system-props">System props</Tab>
            </TabList>
            <TabPanels>
              <TabPanel id="props">
                <Controls exclude={systemProps} />
              </TabPanel>
              <TabPanel id="system-props">
                <Controls include={systemProps} />
              </TabPanel>
            </TabPanels>
          </Tabs>
        ) : (
          <Controls />
        )
      ) : null}
      {!isSingleStory && <Stories includePrimary={false} />}
    </>
  );
};
