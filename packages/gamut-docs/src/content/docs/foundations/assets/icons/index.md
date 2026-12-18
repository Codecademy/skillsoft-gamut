---
title: Icons
description: Gamut's icon set, at two sizes.
sidebar:
  label: Overview
---

- [Mini](/foundations/assets/icons/mini/) — 36 icons at a 16×16 scale, for buttons and inline text.
- [Regular](/foundations/assets/icons/regular/) — 335 icons at a 24×24 scale, categorized into Interface, Learning environment, Vendor, and Skills.

Both sets share one import path and one accessibility contract:

```tsx
import { AlertIcon, MiniStarIcon } from '@skillsoft/gamut-icons';
```

Every icon is either `aria-hidden` (the default, since an icon is usually paired with visible text that already conveys its meaning) or explicitly `aria-hidden={false}` with a required `aria-label` — Gamut's types enforce one or the other, never neither.

## Contributing a new icon

**Designers:**

1. Find or request the icon on [Streamline](https://www.streamlinehq.com/) — "Ultimate Regular" for Regular icons, "Core Solid" for Mini icons.
2. Hand the SVG off to an engineer. It should come from Streamline directly.

**Engineers:**

1. Confirm the SVG matches the expected shape: Regular icons need `viewBox="0 0 24 24"` and `stroke-width="1.5"`; Mini icons need `viewBox="0 0 16 16"` and an outline style.
2. Add the Streamline slug (for example, `delete-1`) as the SVG's `<title>` if it's missing.
3. Add the file to `packages/gamut-icons/src/svg/regular/` or `.../mini/`, named `<icon-name>-icon.svg` (regular) or `mini-<icon-name>-icon.svg` (mini).
4. Run `yarn build-all && yarn start` to see it in Storybook. Regular icons default into the Interface category alphabetically — reassign one to a different category, like Vendor, in `constants.tsx` if needed.
5. Open a PR describing where the icon came from and what it's for.

**Troubleshooting:** every icon is transformed by a custom Babel plugin so semi-opaque colors render consistently without overlay artifacts — this occasionally causes rendering surprises:

- If an icon's source SVG has a `<mask>`, ask the designer to remove it; Gamut adds its own mask during the build.
- If an icon sets `fill="none"` on the root `<svg>`, move `fill="none"` onto each `<path>` instead.
