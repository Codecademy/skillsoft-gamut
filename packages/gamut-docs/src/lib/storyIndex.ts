import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

/**
 * Resolves a story's Storybook id from the stories file it lives in and its
 * export name, so docs pages don't hardcode ids that change whenever a story
 * `title` is reorganized. Storybook's `index.json` is the source of truth:
 * every entry carries the `importPath` and `exportName` the id was derived
 * from.
 */

interface IndexEntry {
  type: string;
  id: string;
  importPath: string;
  exportName?: string;
}

// Matches the `build-storybook` target's `outputDir` in
// packages/.storybook/project.json. Astro runs with cwd = packages/gamut-docs.
const BUILT_INDEX_PATH = resolve(
  process.cwd(),
  '../../dist/storybook/styleguide/index.json'
);
const DEV_INDEX_URL = 'http://localhost:6006/index.json';

let cached: Promise<IndexEntry[]> | undefined;

const parse = (raw: string) =>
  Object.values(
    (JSON.parse(raw) as { entries: Record<string, IndexEntry> }).entries
  ).filter((entry) => entry.type === 'story');

const loadFromDevServer = async () => {
  const response = await fetch(DEV_INDEX_URL);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return parse(await response.text());
};

const loadFromBuild = async () =>
  parse(await readFile(BUILT_INDEX_PATH, 'utf8'));

const fetchIndex = async () => {
  // In dev, prefer the live server so a story added locally resolves before
  // any build; fall back to the built index if it isn't running.
  if (import.meta.env.DEV) {
    try {
      return await loadFromDevServer();
    } catch {
      // Fall through to the built index.
    }
  }
  try {
    return await loadFromBuild();
  } catch {
    throw new Error(
      `StoryEmbed couldn't load a Storybook index. Run \`yarn nx run storybook:dev\` ` +
        `or \`yarn nx run storybook:build-storybook\` (expected ${BUILT_INDEX_PATH}).`
    );
  }
};

/*
 * A build reads the index once. Dev reloads it on every lookup: the module
 * outlives requests, so a memoized index would go stale after story edits
 * and would keep a startup failure or built-index fallback until restart.
 */
const loadIndex = () => {
  if (import.meta.env.DEV) return fetchIndex();
  cached ??= fetchIndex();
  return cached;
};

/**
 * @param story Path suffix of the stories file, e.g. "Button/CTAButton.stories.tsx"
 * @param name  Story export name, e.g. "Default"
 */
export const resolveStoryId = async (story: string, name: string) => {
  const entries = await loadIndex();
  const inFile = entries.filter(
    (entry) =>
      entry.importPath === story || entry.importPath.endsWith(`/${story}`)
  );
  const files = [...new Set(inFile.map((entry) => entry.importPath))];
  // Check the file before the export, so an ambiguous path fails even when
  // only one of the matching files has an export with that name.
  const matches =
    files.length === 1
      ? inFile.filter((entry) => entry.exportName === name)
      : [];

  if (matches.length === 1) return matches[0].id;

  const errorMessage =
    files.length === 0
      ? `No stories file ends with "${story}".`
      : files.length > 1
      ? `"${story}" is ambiguous; it matches ${files.join(
          ', '
        )}. Use a longer path.`
      : `No export named "${name}" in ${files.join(', ')}. Available: ${inFile
          .map((entry) => entry.exportName)
          .join(', ')}.`;
  throw new Error(`StoryEmbed: ${errorMessage}`);
};
