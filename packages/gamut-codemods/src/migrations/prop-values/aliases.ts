import fs from 'node:fs';
import { createRequire } from 'node:module';
import nodePath from 'node:path';

import type * as TypeScript from 'typescript';

/*
  Path aliases (`#app/*`) from the tsconfig that governs a file. TypeScript is
  an optional peer: without it, or without a tsconfig, aliases are not followed
  and imports resolve as they did before.
*/

type ParsedConfig = TypeScript.ParsedCommandLine;

/*
  TypeScript from the project being migrated, so its own version is used. The
  codemod's install (an npx cache, say) may not have it, so that's the fallback.
*/
const findTypeScript = (file: string): typeof TypeScript | undefined => {
  const loaders = [
    () => createRequire(nodePath.resolve(file))('typescript'),
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    () => require('typescript'),
  ];
  for (const load of loaders) {
    try {
      return load() as typeof TypeScript;
    } catch {
      /* Try the next place. */
    }
  }
  return undefined;
};

type TypeScriptFor = (file: string) => typeof TypeScript | undefined;

/* Tests replace this to run the path where TypeScript can't be loaded. */
let typeScriptFor: TypeScriptFor = findTypeScript;

export const loadTypeScript = (file: string) => typeScriptFor(file);

export const setTypeScriptFor = (load?: TypeScriptFor) => {
  typeScriptFor = load ?? findTypeScript;
};

const configs = new Map<string, ParsedConfig | null>();

const parseConfig = (
  ts: typeof TypeScript,
  configPath: string
): ParsedConfig | null => {
  if (configs.has(configPath)) return configs.get(configPath) ?? null;
  configs.set(configPath, null);
  const host = {
    ...ts.sys,
    onUnRecoverableConfigFileDiagnostic: () => {},
  };
  const parsed = ts.getParsedCommandLineOfConfigFile(configPath, {}, host);
  configs.set(configPath, parsed ?? null);
  return parsed ?? null;
};

/*
  The tsconfig files that could govern a file: each one from the file's
  directory up, and every project they reference. The file's own project is
  the one whose include and exclude cover it.
*/
const candidateConfigs = (ts: typeof TypeScript, file: string) => {
  const found: string[] = [];
  const seen = new Set<string>();
  const visit = (configPath: string) => {
    if (seen.has(configPath) || !fs.existsSync(configPath)) return;
    seen.add(configPath);
    found.push(configPath);
    const parsed = parseConfig(ts, configPath);
    for (const ref of parsed?.projectReferences ?? []) {
      const target = ref.path;
      const isDir = fs.existsSync(target) && fs.statSync(target).isDirectory();
      visit(isDir ? nodePath.join(target, 'tsconfig.json') : target);
    }
  };
  for (let dir = nodePath.dirname(file); ; dir = nodePath.dirname(dir)) {
    visit(nodePath.join(dir, 'tsconfig.json'));
    if (nodePath.dirname(dir) === dir) break;
  }
  return found;
};

/* The paths and their base for the config that includes `file`, if one has any. */
const pathsFor = (ts: typeof TypeScript, file: string) => {
  for (const configPath of candidateConfigs(ts, file)) {
    const parsed = parseConfig(ts, configPath);
    if (!parsed?.options.paths) continue;
    if (!parsed.fileNames.includes(nodePath.resolve(file))) continue;
    return {
      paths: parsed.options.paths as Record<string, string[]>,
      base:
        (parsed.options.pathsBasePath as string | undefined) ??
        nodePath.dirname(configPath),
    };
  }
  return undefined;
};

/*
  Where an alias import could point, in the order the paths list them. A
  `*` in a pattern matches any text, and the same text fills the target.
*/
export const aliasBases = (file: string, spec: string): string[] => {
  const ts = loadTypeScript(file);
  if (!ts) return [];
  const project = pathsFor(ts, file);
  if (!project) return [];
  const bases: string[] = [];
  for (const [pattern, targets] of Object.entries(project.paths)) {
    const star = pattern.indexOf('*');
    let captured: string | undefined;
    if (star === -1) {
      if (pattern === spec) captured = '';
    } else {
      const prefix = pattern.slice(0, star);
      const suffix = pattern.slice(star + 1);
      if (
        spec.length >= prefix.length + suffix.length &&
        spec.startsWith(prefix) &&
        spec.endsWith(suffix)
      ) {
        captured = spec.slice(prefix.length, spec.length - suffix.length);
      }
    }
    if (captured === undefined) continue;
    for (const target of targets) {
      bases.push(
        nodePath.resolve(project.base, target.split('*').join(captured))
      );
    }
  }
  return bases;
};
