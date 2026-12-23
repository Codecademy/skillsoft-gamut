---
name: gamut-migration
description: Use this skill to start any @skillsoft/gamut-codemods migration (scope-swap, color-roles, or a later preset). It holds the shared workflow and points to the skill for each preset: gamut-scope-swap for scope-swap, gamut-color-roles for color-roles, including its warnings about a removed `lxStudioPalette` (theme values that named palette colors). Load the preset's skill for what that preset reports. Not for day-to-day Gamut usage after a migration (see gamut-review) or for building new UI.
---

# Gamut Migration

Help an app move with a `@skillsoft/gamut-codemods` preset. The codemod does the mechanical rewrite. This skill covers the steps every preset shares. Then load the skill for the preset you're running, which covers what it reports and what it leaves for a person.

## Presets

| Preset               | Use it for                                                                                              | Run order          | Skill                             |
| -------------------- | ------------------------------------------------------------------------------------------------------- | ------------------ | --------------------------------- |
| `scope-swap`         | Moving from `@codecademy/gamut*` to `@skillsoft/gamut*`                                                 | First              | `gamut-scope-swap`                |
| `color-roles`        | Moving Gamut color names onto the roles of the color system, and handling the removed `lxStudioPalette` | After `scope-swap` | `gamut-color-roles`               |
| `size-and-alignment` | Size values to `sm` / `md` / `lg`, and alignment values to `start` / `end`                              | After `scope-swap` | None yet. Use the codemods README |

Sources of truth, in order:

1. The codemod's README in `@skillsoft/gamut-codemods`, and `npx @skillsoft/gamut-codemods list` for the presets and the migrations in each.
2. The installed `@skillsoft/gamut` type declarations in `node_modules`. Before you suggest an import, confirm the symbol is actually exported there. Don't invent replacements.
3. The rest of the Gamut skills in this plugin, for choosing a replacement component or style API.

## Workflow (every preset)

1. **Ask which version to migrate to.** Ask the user for the `@skillsoft/*` version: a published range such as `^0.0.1`, or `commit:<sha>` for a pkg.pr.new preview, where `<sha>` is the full head commit of the PR (`gh pr view <n> --json headRefOid --jq .headRefOid`). Don't pick one yourself. Don't use a PR-number tarball: it installs duplicate packages. Pass it as `--target=<version>` on the preview and on the run. A real run that adds `@skillsoft` packages to package.json refuses to write without it.
2. **Check the starting state.** Run `git status`. The codemod refuses to write into uncommitted changes unless it gets `--force`. If the tree is dirty, ask the user to commit or stash first. Don't add `--force` on your own.
3. **Preview.** Run `npx @skillsoft/gamut-codemods <preset> . --dry --target=<version>`. It prints every file it would change and its warnings, and writes nothing. Run this before a real run.
4. **Run it,** once the user confirms the preview: `npx @skillsoft/gamut-codemods <preset> . --target=<version>`. Run `scope-swap` before `color-roles`. Options:
   - `--only=a,b` runs a subset of a preset's migrations, by name.
   - `--no-report` skips the leftovers report.
   - To undo a run, `git checkout .`. That only restores the original state if the tree was clean before the run.
5. **Triage the output in this order.** Warnings first, because some change runtime behavior. Then leftovers and comments. Then next steps.
6. **Verify.** Reinstall with `yarn`, run the formatter, then type-check, lint, test, and build. If the app uses Module Federation, test the host and its remotes together.

If the codemod has already run, ask the user to paste the warnings and the leftovers list. If they can't, find the old names yourself (for `scope-swap`). Exclude lockfiles and build output:

```sh
grep -rn "@codecademy/gamut" --exclude-dir=node_modules --exclude-dir=dist --exclude=yarn.lock .
```

## Adding a preset

When a preset ships in `@skillsoft/gamut-codemods`, document it in the same change:

1. Add a row to the Presets table above, with the name `list` prints and the skill that covers it.
2. Add a `gamut-<preset>` skill in this plugin. It covers the command, what the preset rewrites and skips, the warning prefixes (`[migration-name]`) and what to do about each, and the checks before calling it done.
3. If the preset leaves comments or leftovers for a person, document the marker and how to resolve it, the way `color-roles:` does.
4. Keep the codemod README in step: its preset table and a "Running <name>" section. The skill points there for limits.

## What not to do

- Don't run the codemod on a dirty tree, and don't pass `--force` to get past the check.
- Don't hand-edit build output or generated files to get a run to pass. The codemod skips them on purpose.
- Don't bump any `@skillsoft/*` package outside the group's shared version. The packages move together.

## Reporting back

Say what the codemod changed, which warnings and leftovers are still open, which ones you fixed, and what the user should verify by hand. If you haven't seen the codemod output, ask for it before you start guessing at fixes.
