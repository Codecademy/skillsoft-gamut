---
'@skillsoft/gamut': minor
---

Popovers and tips stack on the right layer.

- `Popover` takes a `zIndex` for its portal, defaulting to `popover`. Floating tips (`ToolTip`, `InfoTip` and `PreviewTip` with `placement="floating"`) use `topmost`, so they show over toasts.
- An inline `PopoverContainer`, such as the `DatePicker` calendar in its default inline placement, uses the `floating` layer instead of a raw `5`, so it shows over sticky table headers and stays under the app bar.
