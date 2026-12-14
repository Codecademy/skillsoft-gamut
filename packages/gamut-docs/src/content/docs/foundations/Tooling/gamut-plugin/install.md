---
title: Install
description: Install and update the Gamut plugin for Cursor or Claude Code from the gamut CLI.
---

The plugin installs agent context — skills and rules. It doesn't add Gamut packages to your app; see [Installation](/getting-started/installation/) for `package.json` setup, and the `gamut-theming` skill for `GamutProvider` setup.

Run commands from your app repository root.

## Install

```sh
# Cursor (default) — skills and rules
gamut plugin install

# Claude Code
gamut plugin install claude
```

### Options

| Flag              | Purpose                                                                                                                         |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `--scope <scope>` | Cursor only. `all` (default): `skills/` and `rules/`. Or one directory: `skills`, `rules`, or `agents` (reserved; empty today). |

`gamut plugin install claude` always registers the full plugin through the Claude marketplace — `--scope` doesn't apply to it.

## Update and remove

```sh
# Check what is installed
gamut plugin list

# Refresh after @skillsoft/gamut updates
gamut plugin update

# Remove plugin content from an editor
gamut plugin remove
gamut plugin remove claude
```

## What gets installed

From `packages/gamut-agent-tools/`:

| Directory | Purpose                                                                      |
| --------- | ---------------------------------------------------------------------------- |
| `skills/` | Task playbooks (theming, ColorMode, system props, forms, testing, and more). |
| `rules/`  | Always-on guardrails, like accessibility.                                    |
| `agents/` | Reserved for future Cursor agent definitions; empty in current releases.     |
