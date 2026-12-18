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
  tags?: string[];
}

// Matches the tag defined in packages/.storybook/main.ts `tags`.
const TEST_ONLY_TAG = 'test-only';

// Port must match the `dev` target's `port` option in
// packages/.storybook/project.json.
const STORYBOOK_DEV_ORIGIN = 'http://localhost:6006';
const DEV_INDEX_URL = `${STORYBOOK_DEV_ORIGIN}/index.json`;
const DEV_FETCH_TIMEOUT_MS = 2000;
// Long enough to share one read across a page's embeds, short enough that a
// story edit shows up on the next refresh.
const DEV_CACHE_MS = 2000;

// Matches the `build-storybook` target's `outputDir` in
// packages/.storybook/project.json. Astro runs with cwd = packages/gamut-docs.
const BUILT_INDEX_PATH = resolve(
  process.cwd(),
  '../../dist/storybook/styleguide/index.json'
);

// TODO: update the origin after DNS skillsoft.gamut.com is live
/**
 * Where embeds and links point: the Storybook dev server in development, and
 * the `/storybook` directory deployed alongside the docs in a built site.
 */
export const storybookOrigin = import.meta.env.DEV
  ? STORYBOOK_DEV_ORIGIN
  : `${import.meta.env.BASE_URL.replace(/\/$/, '')}/storybook`;

const parseIndex = (raw: string, source: string) => {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch (cause) {
    throw new Error(`resolveStoryId: ${source} isn't valid JSON.`, { cause });
  }
  const entries = (data as { entries?: unknown } | null)?.entries;
  if (!entries || typeof entries !== 'object') {
    throw new Error(`resolveStoryId: ${source} has no "entries" object.`);
  }
  return Object.values(entries as Record<string, IndexEntry>).filter(
    (entry) => entry.type === 'story'
  );
};

let warnedDevServerDown = false;

/**
 * Returns `undefined` when the dev server isn't reachable, so the caller can
 * fall back to the built index. A server that answers with an error or a bad
 * index throws instead, rather than quietly falling back to a stale build.
 */
const readFromDevServer = async () => {
  let response: Response;
  try {
    response = await fetch(DEV_INDEX_URL, {
      signal: AbortSignal.timeout(DEV_FETCH_TIMEOUT_MS),
    });
  } catch (error) {
    if (!warnedDevServerDown) {
      warnedDevServerDown = true;
      // eslint-disable-next-line no-console -- dev-only notice in the astro dev terminal
      console.warn(
        `[resolveStoryId] Storybook dev server isn't reachable at ${STORYBOOK_DEV_ORIGIN} ` +
          `(${
            (error as Error).message
          }). Resolving ids from the built index, but embeds ` +
          `will render blank until you run \`yarn nx run storybook:dev\`.`
      );
    }
    return undefined;
  }
  warnedDevServerDown = false;
  if (!response.ok) {
    throw new Error(
      `resolveStoryId: ${DEV_INDEX_URL} returned HTTP ${response.status}. Check the Storybook dev server's output.`
    );
  }
  return parseIndex(await response.text(), DEV_INDEX_URL);
};

const readFromBuild = async () => {
  let raw: string;
  try {
    raw = await readFile(BUILT_INDEX_PATH, 'utf8');
  } catch (cause) {
    throw new Error(
      `resolveStoryId couldn't load a Storybook index. Run \`yarn nx run storybook:dev\` ` +
        `or \`yarn nx run storybook:build-storybook\` (expected ${BUILT_INDEX_PATH}).`,
      { cause }
    );
  }
  return parseIndex(raw, BUILT_INDEX_PATH);
};

const readIndex = async () => {
  // In dev, prefer the live server so a story added locally resolves before
  // any build; fall back to the built index if it isn't running.
  if (import.meta.env.DEV) {
    const live = await readFromDevServer();
    if (live) return live;
  }
  return readFromBuild();
};

let indexPromise: Promise<IndexEntry[]> | undefined;
let indexReadAt = 0;

/*
 * A build reads the index once. Dev rereads it after DEV_CACHE_MS: the module
 * outlives requests, so a permanent cache would go stale after story edits.
 * A failed read is never kept, so the next lookup retries.
 */
const getIndex = () => {
  const expired =
    import.meta.env.DEV && Date.now() - indexReadAt > DEV_CACHE_MS;
  if (!indexPromise || expired) {
    const read = readIndex();
    indexPromise = read;
    indexReadAt = Date.now();
    read.catch(() => {
      if (indexPromise === read) indexPromise = undefined;
    });
  }
  return indexPromise;
};

/**
 * @param file  Path suffix of the stories file, e.g. "Button/CTAButton.stories.tsx"
 * @param story Story export name, e.g. "Default"
 */
export const resolveStoryId = async (file: string, story: string) => {
  const entries = await getIndex();
  // Every `importPath` starts with "./", so this also matches a full path
  // written without the "./".
  const inFile = entries.filter((entry) =>
    entry.importPath.endsWith(`/${file}`)
  );
  const files = [...new Set(inFile.map((entry) => entry.importPath))];

  if (files.length === 0) {
    throw new Error(`resolveStoryId: No stories file ends with "${file}".`);
  }
  // Check the file before the export, so an ambiguous path fails even when
  // only one of the matching files has an export with that name.
  if (files.length > 1) {
    throw new Error(
      `resolveStoryId: "${file}" is ambiguous; it matches ${files.join(
        ', '
      )}. Use a longer path.`
    );
  }

  const match = inFile.find((entry) => entry.exportName === story);
  if (!match) {
    throw new Error(
      `resolveStoryId: No export named "${story}" in ${
        files[0]
      }. Available: ${inFile.map((entry) => entry.exportName).join(', ')}.`
    );
  }
  // Docs leave `test-only` stories out, so a page shouldn't show one either.
  if (match.tags?.includes(TEST_ONLY_TAG)) {
    throw new Error(
      `resolveStoryId: "${story}" in ${files[0]} is tagged "${TEST_ONLY_TAG}". Embed or link a story readers see, or remove the tag.`
    );
  }
  return match.id;
};
