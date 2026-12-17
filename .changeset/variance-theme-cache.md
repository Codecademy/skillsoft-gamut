---
'@skillsoft/variance': patch
---

Fix two cases where scaled props skipped the theme.

- `css`, `variant`, and `states` styles cache per theme, so a theme switch picks up that theme's scale values, such as its depth shadows.
- A callback that returns a scale key, such as `boxShadow={() => 'medium'}` or `zIndex={() => 'modal'}`, resolves through the scale like the literal key does.
