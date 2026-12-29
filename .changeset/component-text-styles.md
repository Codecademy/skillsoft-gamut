---
'@skillsoft/gamut-styles': minor
'@skillsoft/gamut': minor
---

Gamut components match the `Text` variants, which set size, weight, and line height together. Two of these changes reach the most screens:

- **Form section titles default to 24px.** A `GridForm` section title with no `variant` is now `title-sm` at every heading level. Before, it took the size of its heading tag, so the default `h2` was 46px on desktop and 42px on mobile. To keep that size, set `variant: 'title-xl'` on the section.
- **Plain `h3` to `h6` tags have a line height of 1.3.** It was 1.2 in the global styles, while `Text` used 1.3 for the same headings. This affects every plain heading tag in an app that renders Gamut's global styles, including headings in `Markdown`. `h1` and `h2` stay at 1.2.

The other changes are smaller:

- `Modal` and `Dialog` titles use `title-xs`, and the `Flyout` title uses `title-sm`. Their line height is now 1.3.
- `FormGroupLabel` at size `lg` uses `title-xs`: 20px with a line height of 1.3. It was 22px with a line height of 1.5. This also applies to `labelSize="lg"` on `FormGroup` and `ConnectedFormGroup`.
- `FormError` text is 12px. It was the browser's `small` size, usually 13px.
- `ToolTip` text is 12px instead of 14px, including the tips on `IconButton`. `InfoTip` and `PreviewTip` keep their sizes.
- `BarChart` axis labels are 12px instead of 14px.
- `Markdown` table text is 14px instead of 13px.
