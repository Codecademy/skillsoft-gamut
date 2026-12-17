---
title: Using this site
description: How the site's five sections are organized, and how topic tabs and component pages are laid out.
sidebar:
  order: 3
---

Engineers, designers and agents all read the same pages. Each page holds one kind of content: an explanation, a how-to or a reference. Search covers every section.

## The five sections

- **Getting started**: installing Gamut, building a first page, best practices, contributing and FAQs. Read Installation and Build your first page in order if you're new to Gamut.
- **Foundations**: design tokens and themes, with one topic per token area, such as color or spacing. Then styling (system props, style helpers and ESLint rules), assets (icons, illustrations and patterns) and AI tools (the Gamut plugin).
- **Components**: one page per component, grouped by what the component does: Actions, Containers, Inputs & forms, Navigation and the rest. If you know what you need but not its name, start with the group.
- **Patterns**: how to combine two or more components to solve one recurring problem, such as a form or a floating menu.
- **Content**: writing UX copy, and Gamut's voice and tone.

Each section's link in the header opens the first page in its sidebar.

## How a topic is laid out

Every Foundations topic has three tabs under its heading. Each tab is its own page with its own URL, and the sidebar links to the Overview.

| Tab      | Holds                                                                                         |
| -------- | --------------------------------------------------------------------------------------------- |
| Overview | What the topic is, how it works, and its rules for accessibility and color modes              |
| Usage    | One section per task, each with its code, do and don't examples, and the rule in one sentence |
| Tokens   | A table of every token: its name, its code, its light and dark values, and a one-line use     |

**Previous** and **Next** at the bottom of a page go through the tabs in order, then on to the next topic.

A component too large for one page uses the same tabs, with Reference for its full API in place of Tokens. GridForm is one.

## How a component page is laid out

Every component page has the same sections in the same order:

1. **Header**: the title, the component's status, and a link to the source.
2. **Usage**: when to use the component, and a **When NOT to use** list that names the component to use instead.
3. **Anatomy**: a numbered list of the component's parts. Non-visual utilities skip it.
4. **Usage examples**: recipes for tasks that need state, callbacks or other components. Components with nothing to wire up skip it.
5. **Playground**: a live Storybook example. Open it in Storybook to try every prop with its controls.

To decide whether to use a component, start at Usage. To see what a prop does, go to the Playground.
