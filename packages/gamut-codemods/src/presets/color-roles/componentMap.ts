/*
  Generated from design's component map: COMPONENTS in @skillsoft/gamut-system
  src/migration.ts. Each component's variants and the role for each slot.
  Regenerate with scripts/gen-component-map.ts in gamut-codemods; don't edit
  it by hand.
*/
export interface ComponentSlot {
  slot: string;
  kind: 'fill' | 'text' | 'icon' | 'border' | 'veil';
  legacy: string;
  role: string;
  note?: string;
  knockout?: boolean;
}

export interface ComponentVariant {
  name: string;
  legacyName?: string;
  slots: ComponentSlot[];
  on?: string;
}

export interface ComponentMapping {
  id: string;
  name: string;
  summary: string;
  variants: ComponentVariant[];
  shared?: ComponentSlot[];
  open?: string[];
}

export const componentMap: ComponentMapping[] = [
  {
    id: 'alert',
    name: 'Alert',
    summary:
      'Status variants move from saturated fills with auto-contrast text to the status tints: `surface-*` behind, `text-*` on the icon and the message. A floating Alert takes its `text-*` ink on the border too. The buttons inside follow the secondary button.',
    variants: [
      {
        name: 'Error',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'red-600',
            role: 'surface-error',
          },
          {
            slot: 'Icon',
            kind: 'icon',
            legacy: 'auto (Background)',
            role: 'text-error',
          },
          {
            slot: 'Message',
            kind: 'text',
            legacy: 'auto (Background)',
            role: 'text-error',
          },
        ],
      },
      {
        name: 'Success',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'green',
            role: 'surface-success',
          },
          {
            slot: 'Icon',
            kind: 'icon',
            legacy: 'auto (Background)',
            role: 'text-success',
          },
          {
            slot: 'Message',
            kind: 'text',
            legacy: 'auto (Background)',
            role: 'text-success',
          },
        ],
      },
      {
        name: 'Warning',
        legacyName: 'notice',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'orange',
            role: 'surface-warning',
          },
          {
            slot: 'Icon',
            kind: 'icon',
            legacy: 'auto (Background)',
            role: 'text-warning',
          },
          {
            slot: 'Message',
            kind: 'text',
            legacy: 'auto (Background)',
            role: 'text-warning',
          },
        ],
      },
      {
        name: 'Info',
        legacyName: 'general',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'blue',
            role: 'surface-brand-subtle',
          },
          {
            slot: 'Icon',
            kind: 'icon',
            legacy: 'auto (Background)',
            role: 'action-primary',
          },
          {
            slot: 'Message',
            kind: 'text',
            legacy: 'auto (Background)',
            role: 'text-default',
          },
        ],
      },
      {
        name: 'Feature',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'blue-300',
            role: 'surface-brand',
          },
          {
            slot: 'Icon',
            kind: 'icon',
            legacy: 'auto (Background)',
            role: 'action-primary',
          },
          {
            slot: 'Message',
            kind: 'text',
            legacy: 'auto (Background)',
            role: 'text-default',
          },
        ],
      },
      {
        name: 'Subtle',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'background-hover',
            role: 'surface-sunken',
          },
          {
            slot: 'Icon',
            kind: 'icon',
            legacy: 'auto (Background)',
            role: 'text-subtle',
          },
          {
            slot: 'Message',
            kind: 'text',
            legacy: 'auto (Background)',
            role: 'text-default',
          },
        ],
      },
    ],
    shared: [
      {
        slot: 'Floating border',
        kind: 'border',
        legacy: 'navy',
        role: 'border-default',
        note: 'Inline placement keeps no border.',
      },
      {
        slot: 'CTA button',
        kind: 'fill',
        legacy: 'FillButton secondary, auto mode',
        role: 'action-neutral',
        note: 'Label is `text-inverse`.',
      },
      {
        slot: 'Close / expand',
        kind: 'icon',
        legacy: 'IconButton / TextButton secondary',
        role: 'action-neutral',
        note: 'Hover and press are `state-hover` / `state-pressed`.',
      },
    ],
  },
  {
    id: 'fill-button',
    name: 'FillButton',
    summary:
      'Each variant maps onto its action family, which now has a pressed step of its own. Labels are `text-inverse` on every fill, so a label never depends on the color mode a parent forces. Every variant, danger included, takes the one `action-primary` focus ring; disabled labels are a knockout.',
    variants: [
      {
        name: 'Primary',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'primary',
            role: 'action-primary',
          },
          {
            slot: 'Hover fill',
            kind: 'fill',
            legacy: 'primary-hover',
            role: 'action-primary-hover',
          },
          {
            slot: 'Pressed fill',
            kind: 'fill',
            legacy: 'primary + border-primary',
            role: 'action-primary-pressed',
          },
          {
            slot: 'Label',
            kind: 'text',
            legacy: 'background',
            role: 'text-inverse',
          },
          {
            slot: 'Focus ring',
            kind: 'border',
            legacy: 'primary',
            role: 'action-primary',
          },
        ],
      },
      {
        name: 'Secondary',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'secondary',
            role: 'action-neutral',
          },
          {
            slot: 'Hover fill',
            kind: 'fill',
            legacy: 'secondary-hover',
            role: 'action-neutral-hover',
          },
          {
            slot: 'Pressed fill',
            kind: 'fill',
            legacy: 'secondary + border-primary',
            role: 'action-neutral-pressed',
          },
          {
            slot: 'Label',
            kind: 'text',
            legacy: 'background',
            role: 'text-inverse',
          },
          {
            slot: 'Focus ring',
            kind: 'border',
            legacy: 'secondary',
            role: 'action-primary',
          },
        ],
      },
      {
        name: 'Danger',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'danger',
            role: 'action-danger',
          },
          {
            slot: 'Hover fill',
            kind: 'fill',
            legacy: 'danger-hover',
            role: 'action-danger-hover',
          },
          {
            slot: 'Pressed fill',
            kind: 'fill',
            legacy: 'danger + border-primary',
            role: 'action-danger-pressed',
          },
          {
            slot: 'Label',
            kind: 'text',
            legacy: 'background',
            role: 'text-inverse',
          },
          {
            slot: 'Focus ring',
            kind: 'border',
            legacy: 'danger',
            role: 'action-primary',
          },
        ],
      },
    ],
    shared: [
      {
        slot: 'Disabled fill',
        kind: 'fill',
        legacy: 'background-disabled',
        role: 'action-disabled',
      },
      {
        slot: 'Disabled label',
        kind: 'text',
        legacy: 'text-disabled',
        role: 'surface-raised',
        knockout: true,
        note: 'Knockout: the surface the control sits on shows through.',
      },
      {
        slot: 'Interface variant',
        kind: 'fill',
        legacy: 'interface',
        role: 'action-primary',
        note: 'Merges into primary.',
      },
    ],
  },
  {
    id: 'stroke-button',
    name: 'StrokeButton',
    summary:
      'Stroke and label take the action color; hover and press become veils over the surface instead of a gray fill and a full inversion.',
    variants: [
      {
        name: 'Primary',
        on: 'surface-raised',
        slots: [
          {
            slot: 'Stroke',
            kind: 'border',
            legacy: 'primary',
            role: 'action-primary',
          },
          {
            slot: 'Label',
            kind: 'text',
            legacy: 'primary',
            role: 'action-primary',
          },
          {
            slot: 'Hover',
            kind: 'veil',
            legacy: 'background-hover',
            role: 'state-hover',
          },
          {
            slot: 'Pressed',
            kind: 'veil',
            legacy: 'primary fill, background label',
            role: 'state-pressed',
          },
          {
            slot: 'Focus ring',
            kind: 'border',
            legacy: 'primary',
            role: 'action-primary',
          },
        ],
      },
      {
        name: 'Secondary',
        on: 'surface-raised',
        slots: [
          {
            slot: 'Stroke',
            kind: 'border',
            legacy: 'secondary',
            role: 'action-neutral',
          },
          {
            slot: 'Label',
            kind: 'text',
            legacy: 'secondary',
            role: 'action-neutral',
          },
          {
            slot: 'Hover',
            kind: 'veil',
            legacy: 'background-hover',
            role: 'state-hover',
          },
          {
            slot: 'Pressed',
            kind: 'veil',
            legacy: 'secondary fill, background label',
            role: 'state-pressed',
          },
          {
            slot: 'Focus ring',
            kind: 'border',
            legacy: 'secondary',
            role: 'action-primary',
          },
        ],
      },
      {
        name: 'Danger',
        on: 'surface-raised',
        slots: [
          {
            slot: 'Stroke',
            kind: 'border',
            legacy: 'danger',
            role: 'action-danger',
          },
          {
            slot: 'Label',
            kind: 'text',
            legacy: 'danger',
            role: 'action-danger',
          },
          {
            slot: 'Hover',
            kind: 'veil',
            legacy: 'background-hover',
            role: 'state-hover',
          },
          {
            slot: 'Pressed',
            kind: 'veil',
            legacy: 'danger fill, background label',
            role: 'state-pressed',
          },
          {
            slot: 'Focus ring',
            kind: 'border',
            legacy: 'danger',
            role: 'action-primary',
          },
        ],
      },
    ],
    shared: [
      {
        slot: 'Disabled stroke',
        kind: 'border',
        legacy: 'background-disabled',
        role: 'action-disabled',
      },
      {
        slot: 'Disabled label',
        kind: 'text',
        legacy: 'text-disabled',
        role: 'action-disabled',
      },
    ],
  },
  {
    id: 'text-button',
    name: 'TextButton / IconButton',
    summary:
      'Label or icon in the action color, `state-hover` / `state-pressed` behind it. IconButton keeps secondary as its default, which is now `action-neutral`.',
    variants: [
      {
        name: 'Primary',
        on: 'surface-raised',
        slots: [
          {
            slot: 'Label / icon',
            kind: 'text',
            legacy: 'primary',
            role: 'action-primary',
          },
          {
            slot: 'Focus ring',
            kind: 'border',
            legacy: 'primary',
            role: 'action-primary',
          },
        ],
      },
      {
        name: 'Secondary',
        on: 'surface-raised',
        slots: [
          {
            slot: 'Label / icon',
            kind: 'text',
            legacy: 'secondary',
            role: 'action-neutral',
          },
          {
            slot: 'Focus ring',
            kind: 'border',
            legacy: 'secondary',
            role: 'action-primary',
          },
        ],
      },
      {
        name: 'Danger',
        on: 'surface-raised',
        slots: [
          {
            slot: 'Label / icon',
            kind: 'text',
            legacy: 'danger',
            role: 'action-danger',
          },
          {
            slot: 'Focus ring',
            kind: 'border',
            legacy: 'danger',
            role: 'action-primary',
          },
        ],
      },
      {
        name: 'Interface',
        on: 'surface-raised',
        slots: [
          {
            slot: 'Label / icon',
            kind: 'text',
            legacy: 'text',
            role: 'text-default',
          },
          {
            slot: 'Focus ring',
            kind: 'border',
            legacy: 'primary',
            role: 'action-primary',
          },
        ],
      },
    ],
    shared: [
      {
        slot: 'Hover',
        kind: 'veil',
        legacy: 'background-hover',
        role: 'state-hover',
      },
      {
        slot: 'Pressed',
        kind: 'veil',
        legacy: 'text (label color)',
        role: 'state-pressed',
      },
      {
        slot: 'Disabled label',
        kind: 'text',
        legacy: 'text-disabled',
        role: 'action-disabled',
      },
    ],
  },
  {
    id: 'cta-button',
    name: 'CTAButton',
    summary:
      'Fills follow primary FillButton. The shadow comes from the elevation system: the soft raised shadow in core, the hard offset in the codecademy theme only.',
    variants: [
      {
        name: 'Primary',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'primary',
            role: 'action-primary',
          },
          {
            slot: 'Hover fill',
            kind: 'fill',
            legacy: 'primary-hover',
            role: 'action-primary-hover',
          },
          {
            slot: 'Pressed fill',
            kind: 'fill',
            legacy: 'secondary',
            role: 'action-primary-pressed',
          },
          {
            slot: 'Label',
            kind: 'text',
            legacy: 'background',
            role: 'text-inverse',
          },
        ],
      },
    ],
    shared: [
      {
        slot: 'Focus ring',
        kind: 'border',
        legacy: 'primary',
        role: 'action-primary',
      },
      {
        slot: 'Disabled fill',
        kind: 'fill',
        legacy: 'background-disabled',
        role: 'action-disabled',
      },
      {
        slot: 'Disabled label',
        kind: 'text',
        legacy: 'text-disabled',
        role: 'surface-raised',
        knockout: true,
        note: 'Knockout: the surface the control sits on shows through.',
      },
      {
        slot: 'Shadow (key)',
        kind: 'veil',
        legacy: 'text (as box-shadow)',
        role: 'shadow-key',
        note: 'Raised depth. Core: soft shadow. Codecademy theme: the hard offset, drawn in shadow-key.',
      },
      {
        slot: 'Shadow (ambient)',
        kind: 'veil',
        legacy: 'text (as box-shadow)',
        role: 'shadow-ambient',
        note: 'Transparent in the codecademy theme.',
      },
    ],
  },
  {
    id: 'anchor',
    name: 'Anchor',
    summary:
      'Links are `action-primary` and keep their underline: color alone never separates a link from body text.',
    variants: [
      {
        name: 'Inline / standard',
        on: 'surface-default',
        slots: [
          {
            slot: 'Text',
            kind: 'text',
            legacy: 'primary',
            role: 'action-primary',
          },
          {
            slot: 'Hover text',
            kind: 'text',
            legacy: 'primary',
            role: 'action-primary-hover',
          },
        ],
      },
      {
        name: 'Interface',
        on: 'surface-raised',
        slots: [
          {
            slot: 'Text',
            kind: 'text',
            legacy: 'text',
            role: 'text-default',
          },
          {
            slot: 'Hover text',
            kind: 'text',
            legacy: 'primary',
            role: 'action-primary',
          },
        ],
      },
      {
        name: 'Standard secondary',
        on: 'surface-default',
        slots: [
          {
            slot: 'Text',
            kind: 'text',
            legacy: 'text',
            role: 'text-default',
          },
        ],
      },
    ],
    shared: [
      {
        slot: 'Focus ring',
        kind: 'border',
        legacy: 'primary / currentColor',
        role: 'action-primary',
      },
      {
        slot: 'Disabled',
        kind: 'text',
        legacy: 'text-disabled',
        role: 'action-disabled',
      },
    ],
  },
  {
    id: 'badge',
    name: 'Badge',
    summary:
      'Filled badges keep text colors as fills, now as roles: `text-default` and `text-subtle` behind a `text-inverse` label. Accent takes the Two Color brand gradient, `surface-brand`, with a `border-default` edge.',
    variants: [
      {
        name: 'Primary',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'text',
            role: 'text-default',
          },
          {
            slot: 'Label',
            kind: 'text',
            legacy: 'background',
            role: 'text-inverse',
          },
        ],
      },
      {
        name: 'Secondary',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'text-secondary',
            role: 'text-subtle',
          },
          {
            slot: 'Label',
            kind: 'text',
            legacy: 'background',
            role: 'text-inverse',
          },
        ],
      },
      {
        name: 'Tertiary',
        on: 'surface-raised',
        slots: [
          {
            slot: 'Label',
            kind: 'text',
            legacy: 'text-secondary',
            role: 'text-subtle',
          },
          {
            slot: 'Border',
            kind: 'border',
            legacy: 'border-secondary',
            role: 'border-default',
          },
        ],
      },
      {
        name: 'Tertiary fill',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'background',
            role: 'surface-raised',
          },
          {
            slot: 'Label',
            kind: 'text',
            legacy: 'text-secondary',
            role: 'text-subtle',
          },
          {
            slot: 'Border',
            kind: 'border',
            legacy: 'border-secondary',
            role: 'border-default',
          },
        ],
      },
      {
        name: 'Accent',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'yellow',
            role: 'surface-brand',
          },
          {
            slot: 'Label',
            kind: 'text',
            legacy: 'navy',
            role: 'text-default',
          },
          {
            slot: 'Border',
            kind: 'border',
            legacy: 'none',
            role: 'border-default',
            note: 'Holds the edge in dark mode, where the gradient is nearly the surface color.',
          },
        ],
      },
    ],
  },
  {
    id: 'tag',
    name: 'Tag',
    summary:
      'Tags sit on surfaces and take veils for their states. A selection tag, a removable chip for an entered value, stays a dark chip: `text-subtle` behind a `text-inverse` label, like the Secondary badge.',
    variants: [
      {
        name: 'Read only',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'background-disabled',
            role: 'surface-sunken',
          },
          {
            slot: 'Label',
            kind: 'text',
            legacy: 'text',
            role: 'text-default',
          },
        ],
      },
      {
        name: 'Selection',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'text-secondary',
            role: 'text-subtle',
          },
          {
            slot: 'Label',
            kind: 'text',
            legacy: 'background',
            role: 'text-inverse',
          },
          {
            slot: 'Dismiss icon',
            kind: 'icon',
            legacy: 'background',
            role: 'text-inverse',
          },
          {
            slot: 'Dismiss hover',
            kind: 'fill',
            legacy: 'secondary-hover',
            role: 'text-default',
          },
        ],
      },
      {
        name: 'Navigation',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'background-current',
            role: 'surface-raised',
          },
          {
            slot: 'Label',
            kind: 'text',
            legacy: 'text',
            role: 'text-default',
          },
          {
            slot: 'Border',
            kind: 'border',
            legacy: 'border-secondary',
            role: 'border-default',
          },
          {
            slot: 'Hover',
            kind: 'veil',
            legacy: 'background-hover',
            role: 'state-hover',
          },
          {
            slot: 'Pressed',
            kind: 'veil',
            legacy: 'secondary fill, background label',
            role: 'state-pressed',
          },
        ],
      },
      {
        name: 'Suggestion',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'background-current',
            role: 'surface-raised',
          },
          {
            slot: 'Label',
            kind: 'text',
            legacy: 'text',
            role: 'text-default',
          },
          {
            slot: 'Border',
            kind: 'border',
            legacy: 'primary',
            role: 'action-primary',
          },
          {
            slot: 'Hover',
            kind: 'veil',
            legacy: 'background-hover',
            role: 'state-hover',
          },
          {
            slot: 'Pressed',
            kind: 'veil',
            legacy: 'primary fill, background label',
            role: 'state-pressed',
          },
        ],
      },
    ],
    shared: [
      {
        slot: 'Focus ring',
        kind: 'border',
        legacy: 'primary',
        role: 'action-primary',
      },
      {
        slot: 'Disabled fill',
        kind: 'fill',
        legacy: 'background-disabled',
        role: 'action-disabled',
      },
      {
        slot: 'Disabled label',
        kind: 'text',
        legacy: 'text-disabled',
        role: 'surface-raised',
        knockout: true,
        note: 'Knockout: the surface the control sits on shows through.',
      },
      {
        slot: 'Disabled border',
        kind: 'border',
        legacy: 'border-disabled',
        role: 'border-default',
      },
    ],
  },
  {
    id: 'field',
    name: 'Input / TextArea / Select',
    summary:
      'Fields are `surface-raised` with a `border-default` outline. Hover darkens the 1px outline to `border-strong`; focus is a 2px `action-primary` outline, so blue only ever means focus. Error is a 2px `text-error` outline. Disabled drops to `surface-sunken` and draws its outline, label and value in `action-disabled`.',
    variants: [
      {
        name: 'Rest',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'background',
            role: 'surface-raised',
          },
          {
            slot: 'Label',
            kind: 'text',
            legacy: 'text',
            role: 'text-default',
          },
          {
            slot: 'Value',
            kind: 'text',
            legacy: 'text',
            role: 'text-default',
          },
          {
            slot: 'Placeholder',
            kind: 'text',
            legacy: 'browser default',
            role: 'text-subtle',
          },
          {
            slot: 'Border',
            kind: 'border',
            legacy: 'border-primary',
            role: 'border-default',
          },
          {
            slot: 'Chevron',
            kind: 'icon',
            legacy: 'text',
            role: 'text-default',
          },
        ],
      },
      {
        name: 'Hover',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'background',
            role: 'surface-raised',
          },
          {
            slot: 'Border',
            kind: 'border',
            legacy: 'primary',
            role: 'border-strong',
          },
        ],
      },
      {
        name: 'Focus',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'background',
            role: 'surface-raised',
          },
          {
            slot: 'Border + ring',
            kind: 'border',
            legacy: 'primary',
            role: 'action-primary',
          },
        ],
      },
      {
        name: 'Error',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'background',
            role: 'surface-raised',
          },
          {
            slot: 'Border + ring',
            kind: 'border',
            legacy: 'feedback-error',
            role: 'text-error',
          },
          {
            slot: 'Status icon',
            kind: 'icon',
            legacy: 'feedback-error',
            role: 'text-error',
          },
        ],
      },
      {
        name: 'Valid',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'background',
            role: 'surface-raised',
          },
          {
            slot: 'Status icon',
            kind: 'icon',
            legacy: 'feedback-success',
            role: 'text-success',
          },
        ],
      },
      {
        name: 'Disabled',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'background-disabled',
            role: 'surface-sunken',
          },
          {
            slot: 'Label',
            kind: 'text',
            legacy: 'text-disabled',
            role: 'action-disabled',
          },
          {
            slot: 'Value',
            kind: 'text',
            legacy: 'text-disabled',
            role: 'action-disabled',
          },
          {
            slot: 'Border',
            kind: 'border',
            legacy: 'currentColor (text-disabled)',
            role: 'action-disabled',
          },
          {
            slot: 'Chevron',
            kind: 'icon',
            legacy: 'text-disabled',
            role: 'action-disabled',
          },
        ],
      },
    ],
  },
  {
    id: 'select-dropdown',
    name: 'SelectDropdown',
    summary:
      'The control follows the field. The menu is a raised surface, and options take state veils instead of opaque fills.',
    variants: [
      {
        name: 'Menu',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'background',
            role: 'surface-raised',
          },
          {
            slot: 'Border',
            kind: 'border',
            legacy: 'currentColor (text)',
            role: 'border-subtle',
          },
          {
            slot: 'Option',
            kind: 'text',
            legacy: 'text',
            role: 'text-default',
          },
          {
            slot: 'Option subtitle',
            kind: 'text',
            legacy: 'text-disabled',
            role: 'text-subtle',
          },
          {
            slot: 'Group heading',
            kind: 'text',
            legacy: 'text-disabled',
            role: 'text-subtle',
          },
          {
            slot: 'Group divider',
            kind: 'border',
            legacy: 'text-disabled',
            role: 'border-subtle',
          },
          {
            slot: 'No options',
            kind: 'text',
            legacy: 'text-secondary',
            role: 'text-subtle',
          },
          {
            slot: 'Create option',
            kind: 'text',
            legacy: 'primary',
            role: 'action-primary',
          },
        ],
      },
      {
        name: 'Option states',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'background',
            role: 'surface-raised',
          },
          {
            slot: 'Focused',
            kind: 'veil',
            legacy: 'background-hover',
            role: 'state-hover',
          },
          {
            slot: 'Selected',
            kind: 'veil',
            legacy: 'background-selected',
            role: 'state-selected',
          },
          {
            slot: 'Disabled',
            kind: 'text',
            legacy: 'text-disabled',
            role: 'action-disabled',
          },
        ],
      },
    ],
    shared: [
      {
        slot: 'Error top border',
        kind: 'border',
        legacy: 'feedback-error',
        role: 'text-error',
      },
      {
        slot: 'Multi-value chip',
        kind: 'fill',
        legacy: 'text-secondary',
        role: 'surface-sunken',
        note: 'Follows the selection Tag.',
      },
    ],
  },
  {
    id: 'checkbox',
    name: 'Checkbox / Radio',
    summary:
      'Unchecked boxes and rings are `border-default`; checked takes `action-primary`. A checked radio renders in the text color today because of a style override, and becomes blue.',
    variants: [
      {
        name: 'Checkbox checked',
        slots: [
          {
            slot: 'Box fill',
            kind: 'fill',
            legacy: 'primary',
            role: 'action-primary',
          },
          {
            slot: 'Check mark',
            kind: 'icon',
            legacy: 'background',
            role: 'text-inverse',
          },
        ],
      },
      {
        name: 'Unchecked',
        on: 'surface-raised',
        slots: [
          {
            slot: 'Box / ring',
            kind: 'border',
            legacy: 'border-primary / currentColor',
            role: 'border-default',
          },
          {
            slot: 'Label',
            kind: 'text',
            legacy: 'text',
            role: 'text-default',
          },
        ],
      },
      {
        name: 'Radio checked',
        on: 'surface-raised',
        slots: [
          {
            slot: 'Dot',
            kind: 'icon',
            legacy: 'currentColor (text)',
            role: 'action-primary',
          },
          {
            slot: 'Ring',
            kind: 'border',
            legacy: 'currentColor (text)',
            role: 'action-primary',
          },
        ],
      },
      {
        name: 'Error',
        on: 'surface-raised',
        slots: [
          {
            slot: 'Ring / dot',
            kind: 'icon',
            legacy: 'feedback-error',
            role: 'text-error',
          },
        ],
      },
    ],
    shared: [
      {
        slot: 'Hover / focus ring',
        kind: 'border',
        legacy: 'primary',
        role: 'action-primary',
      },
      {
        slot: 'Disabled fill',
        kind: 'fill',
        legacy: 'text-disabled',
        role: 'action-disabled',
      },
      {
        slot: 'Disabled check',
        kind: 'icon',
        legacy: 'background',
        role: 'surface-raised',
        knockout: true,
        note: 'Knockout, like a disabled button label.',
      },
      {
        slot: 'Disabled label',
        kind: 'text',
        legacy: 'text-disabled',
        role: 'action-disabled',
      },
    ],
  },
  {
    id: 'toggle',
    name: 'Toggle',
    summary:
      'The checked track is `action-primary`. The unchecked track borrows `border-default` as a fill, the role guaranteed at 3:1 on every surface.',
    variants: [
      {
        name: 'On',
        slots: [
          {
            slot: 'Track',
            kind: 'fill',
            legacy: 'primary',
            role: 'action-primary',
          },
          {
            slot: 'Knob',
            kind: 'icon',
            legacy: 'white',
            role: 'surface-raised',
          },
        ],
      },
      {
        name: 'Off',
        slots: [
          {
            slot: 'Track',
            kind: 'fill',
            legacy: 'text-disabled',
            role: 'border-default',
          },
          {
            slot: 'Knob',
            kind: 'icon',
            legacy: 'white',
            role: 'surface-raised',
          },
        ],
      },
    ],
    shared: [
      {
        slot: 'Focus ring',
        kind: 'border',
        legacy: 'primary',
        role: 'action-primary',
      },
      {
        slot: 'Disabled',
        kind: 'fill',
        legacy: 'opacity 0.5',
        role: 'action-disabled',
      },
    ],
  },
  {
    id: 'form-group',
    name: 'FormGroup',
    summary:
      'Description text drops to `text-subtle`; the error message is `text-error` and keeps its icon.',
    variants: [
      {
        name: 'Labels and messages',
        on: 'surface-raised',
        slots: [
          {
            slot: 'Label',
            kind: 'text',
            legacy: 'text',
            role: 'text-default',
          },
          {
            slot: 'Description',
            kind: 'text',
            legacy: 'text',
            role: 'text-subtle',
          },
          {
            slot: 'Error',
            kind: 'text',
            legacy: 'feedback-error',
            role: 'text-error',
          },
          {
            slot: 'Disabled label',
            kind: 'text',
            legacy: 'text-disabled',
            role: 'action-disabled',
          },
        ],
      },
    ],
  },
  {
    id: 'card',
    name: 'Card',
    summary:
      'Two variants replace the literal color names: `default` and `brand`. Default is `surface-raised` (white in light mode); default, white, beige and navy all become it. Brand is the featured card on the `surface-brand` gradient; yellow and hyper become it. Every card has a `border-subtle` hairline. An interactive card adds the raised shadow at rest and the state veil with the raised-hover shadow on hover; the border stays the same. Auto-contrast goes away with the palette variants.',
    variants: [
      {
        name: 'Default',
        legacyName: 'default, white, beige, navy',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'background / palette',
            role: 'surface-raised',
          },
          {
            slot: 'Text',
            kind: 'text',
            legacy: 'text / auto (Background)',
            role: 'text-default',
          },
        ],
      },
      {
        name: 'Theme',
        legacyName: 'yellow, hyper',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'yellow / hyper',
            role: 'surface-brand',
            note: 'The featured card, on the brand gradient.',
          },
          {
            slot: 'Text',
            kind: 'text',
            legacy: 'auto (Background)',
            role: 'text-default',
          },
        ],
      },
      {
        name: 'Interactive',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'background',
            role: 'surface-raised',
            note: 'Either variant can be interactive; a brand card keeps its `surface-brand` fill.',
          },
          {
            slot: 'Hover',
            kind: 'veil',
            legacy: 'shadow-primary (offset shadow)',
            role: 'state-hover',
            note: 'Hover composes the veil and the raised-hover shadow. The shadow and veil show the card is interactive, so the border does not change.',
          },
          {
            slot: 'Shadow (key)',
            kind: 'veil',
            legacy: 'shadow-primary',
            role: 'shadow-key',
            note: 'Raised depth at rest, raised-hover on hover.',
          },
          {
            slot: 'Shadow (ambient)',
            kind: 'veil',
            legacy: 'shadow-primary',
            role: 'shadow-ambient',
          },
        ],
      },
    ],
    shared: [
      {
        slot: 'Border',
        kind: 'border',
        legacy: 'border-primary',
        role: 'border-subtle',
      },
    ],
  },
  {
    id: 'disclosure',
    name: 'Disclosure',
    summary:
      'Variants map onto the surface stack; the header gets state veils, and focus is a ring rather than a fill.',
    variants: [
      {
        name: 'Default',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'background',
            role: 'surface-raised',
          },
          {
            slot: 'Header text',
            kind: 'text',
            legacy: 'text',
            role: 'text-default',
          },
          {
            slot: 'Overline',
            kind: 'text',
            legacy: 'text-secondary',
            role: 'text-subtle',
          },
        ],
      },
      {
        name: 'Subtle',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'background-selected',
            role: 'surface-sunken',
          },
          {
            slot: 'Header text',
            kind: 'text',
            legacy: 'text',
            role: 'text-default',
          },
        ],
      },
      {
        name: 'Transparent',
        on: 'surface-default',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'background-current',
            role: 'inherit',
          },
          {
            slot: 'Header text',
            kind: 'text',
            legacy: 'text',
            role: 'text-default',
          },
        ],
      },
    ],
    shared: [
      {
        slot: 'Border',
        kind: 'border',
        legacy: 'border-primary',
        role: 'border-default',
      },
      {
        slot: 'Header hover',
        kind: 'veil',
        legacy: 'background-hover',
        role: 'state-hover',
      },
      {
        slot: 'Header focus',
        kind: 'border',
        legacy: 'background-selected + primary ring',
        role: 'action-primary',
      },
      {
        slot: 'Panel fill',
        kind: 'fill',
        legacy: 'background-selected',
        role: 'surface-sunken',
      },
      {
        slot: 'Disabled header',
        kind: 'fill',
        legacy: 'background-disabled',
        role: 'action-disabled',
      },
      {
        slot: 'Disabled label',
        kind: 'text',
        legacy: 'text-disabled',
        role: 'surface-raised',
        knockout: true,
        note: 'Knockout: the surface the control sits on shows through.',
      },
    ],
  },
  {
    id: 'list',
    name: 'List / DataTable / DataList',
    summary:
      'Rows sit on `surface-raised` with `border-subtle` rules. Hover and selection are veils, and selected rows get a tint they lack today. Table stripes move to `surface-sunken`, so a stripe never reads as a selection.',
    variants: [
      {
        name: 'Row',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'background',
            role: 'surface-raised',
          },
          {
            slot: 'Text',
            kind: 'text',
            legacy: 'text',
            role: 'text-default',
          },
          {
            slot: 'Row rule',
            kind: 'border',
            legacy: 'border-primary',
            role: 'border-subtle',
          },
          {
            slot: 'Hover',
            kind: 'veil',
            legacy: 'background-hover',
            role: 'state-hover',
          },
          {
            slot: 'Selected',
            kind: 'veil',
            legacy: 'none (checkbox only)',
            role: 'state-selected',
          },
          {
            slot: 'Focus',
            kind: 'border',
            legacy: 'primary + background-selected',
            role: 'action-primary',
          },
        ],
      },
      {
        name: 'Header',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'background-current',
            role: 'surface-raised',
          },
          {
            slot: 'Text',
            kind: 'text',
            legacy: 'text',
            role: 'text-default',
          },
          {
            slot: 'Rule',
            kind: 'border',
            legacy: 'border-primary (2px)',
            role: 'border-default',
          },
          {
            slot: 'Sort icon',
            kind: 'icon',
            legacy: 'text-disabled',
            role: 'text-subtle',
          },
          {
            slot: 'Sort icon active',
            kind: 'icon',
            legacy: 'text-accent',
            role: 'text-default',
          },
          {
            slot: 'Filter set',
            kind: 'icon',
            legacy: 'primary',
            role: 'action-primary',
          },
        ],
      },
      {
        name: 'Table stripe',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'background-selected',
            role: 'surface-sunken',
          },
          {
            slot: 'Text',
            kind: 'text',
            legacy: 'text',
            role: 'text-default',
          },
        ],
      },
    ],
    shared: [
      {
        slot: 'Scroll shadow',
        kind: 'border',
        legacy: 'background-selected → border-tertiary',
        role: 'border-subtle',
      },
      {
        slot: 'Expand chevron',
        kind: 'icon',
        legacy: 'secondary',
        role: 'action-neutral',
      },
    ],
  },
  {
    id: 'modal',
    name: 'Modal / Dialog',
    summary:
      'The scrim becomes `shadow-scrim`; the panel is `surface-raised` with a hairline. Buttons follow their own mappings.',
    variants: [
      {
        name: 'Panel',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'background',
            role: 'surface-raised',
          },
          {
            slot: 'Title / body',
            kind: 'text',
            legacy: 'text',
            role: 'text-default',
          },
          {
            slot: 'Border',
            kind: 'border',
            legacy: 'border-primary',
            role: 'border-subtle',
          },
          {
            slot: 'Close icon',
            kind: 'icon',
            legacy: 'secondary',
            role: 'action-neutral',
          },
        ],
      },
    ],
    shared: [
      {
        slot: 'Scrim',
        kind: 'veil',
        legacy: 'navy-600',
        role: 'shadow-scrim',
      },
      {
        slot: 'Focus ring',
        kind: 'border',
        legacy: 'primary',
        role: 'action-primary',
      },
      {
        slot: 'Pattern',
        kind: 'icon',
        legacy: 'currentColor (text)',
        role: 'border-subtle',
        note: 'Codecademy theme only.',
      },
    ],
  },
  {
    id: 'flyout',
    name: 'Flyout / Drawer',
    summary:
      'Same as Modal: `shadow-scrim` behind, `surface-raised` panel with a `border-subtle` inner edge.',
    variants: [
      {
        name: 'Panel',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'background (auto) / background-current',
            role: 'surface-raised',
          },
          {
            slot: 'Text',
            kind: 'text',
            legacy: 'auto (Background)',
            role: 'text-default',
          },
          {
            slot: 'Inner edge',
            kind: 'border',
            legacy: 'none',
            role: 'border-subtle',
          },
          {
            slot: 'Close icon',
            kind: 'icon',
            legacy: 'secondary',
            role: 'action-neutral',
          },
        ],
      },
    ],
    shared: [
      {
        slot: 'Scrim',
        kind: 'veil',
        legacy: 'navy-600',
        role: 'shadow-scrim',
      },
      {
        slot: 'Focus ring',
        kind: 'border',
        legacy: 'primary',
        role: 'action-primary',
      },
    ],
  },
  {
    id: 'toast',
    name: 'Toast',
    summary:
      'A raised panel with a hairline edge; its shadow separates it from whatever it floats over.',
    variants: [
      {
        name: 'Panel',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'background',
            role: 'surface-raised',
          },
          {
            slot: 'Text',
            kind: 'text',
            legacy: 'text',
            role: 'text-default',
          },
          {
            slot: 'Border',
            kind: 'border',
            legacy: 'border-primary',
            role: 'border-subtle',
          },
          {
            slot: 'Close icon',
            kind: 'icon',
            legacy: 'secondary',
            role: 'action-neutral',
          },
        ],
      },
    ],
    shared: [
      {
        slot: 'Offset pattern',
        kind: 'icon',
        legacy: 'currentColor (text)',
        role: 'border-subtle',
        note: 'Codecademy theme only.',
      },
    ],
  },
  {
    id: 'tooltip',
    name: 'ToolTip / InfoTip / Popover',
    summary:
      'Every floating surface is `surface-raised` with a `border-subtle` edge, beak included, and its shadow does the separating. A floating Alert is the exception: its edge takes its status ink. `background-contrast` goes away.',
    variants: [
      {
        name: 'Tip body',
        legacyName: 'ToolTip, InfoTip, Popover secondary',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'background-contrast',
            role: 'surface-raised',
          },
          {
            slot: 'Text',
            kind: 'text',
            legacy: 'text',
            role: 'text-default',
          },
          {
            slot: 'Border + beak',
            kind: 'border',
            legacy: 'border-primary',
            role: 'border-subtle',
          },
        ],
      },
      {
        name: 'Popover',
        legacyName: 'Popover primary, Coachmark',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'background',
            role: 'surface-raised',
          },
          {
            slot: 'Text',
            kind: 'text',
            legacy: 'text',
            role: 'text-default',
          },
          {
            slot: 'Border + beak',
            kind: 'border',
            legacy: 'border-primary',
            role: 'border-subtle',
          },
        ],
      },
      {
        name: 'InfoTip button',
        on: 'surface-raised',
        slots: [
          {
            slot: 'Icon',
            kind: 'icon',
            legacy: 'secondary',
            role: 'action-neutral',
          },
          {
            slot: 'Hover',
            kind: 'veil',
            legacy: 'background-hover',
            role: 'state-hover',
          },
          {
            slot: 'Open',
            kind: 'veil',
            legacy: 'background-selected',
            role: 'state-selected',
          },
          {
            slot: 'Disabled',
            kind: 'icon',
            legacy: 'text-disabled',
            role: 'action-disabled',
          },
        ],
      },
    ],
    shared: [
      {
        slot: 'Target focus ring',
        kind: 'border',
        legacy: 'primary',
        role: 'action-primary',
      },
    ],
  },
  {
    id: 'menu',
    name: 'Menu',
    summary:
      'Items hover with a veil instead of turning blue; the active nav item is `state-selected` with an `action-primary` bar.',
    variants: [
      {
        name: 'List',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'background',
            role: 'surface-raised',
          },
          {
            slot: 'Item',
            kind: 'text',
            legacy: 'text',
            role: 'text-default',
          },
          {
            slot: 'Border',
            kind: 'border',
            legacy: 'border-primary',
            role: 'border-subtle',
          },
          {
            slot: 'Separator',
            kind: 'border',
            legacy: 'text-disabled',
            role: 'border-subtle',
          },
          {
            slot: 'Disabled item',
            kind: 'text',
            legacy: 'text-disabled',
            role: 'action-disabled',
          },
        ],
      },
      {
        name: 'Item states',
        slots: [
          {
            slot: 'Fill',
            kind: 'fill',
            legacy: 'background',
            role: 'surface-raised',
          },
          {
            slot: 'Hover',
            kind: 'veil',
            legacy: 'primary (text color)',
            role: 'state-hover',
          },
          {
            slot: 'Active (fixed)',
            kind: 'veil',
            legacy: 'background-selected',
            role: 'state-selected',
          },
          {
            slot: 'Active bar',
            kind: 'border',
            legacy: 'secondary',
            role: 'action-primary',
          },
          {
            slot: 'Focus ring',
            kind: 'border',
            legacy: 'primary',
            role: 'action-primary',
          },
        ],
      },
    ],
  },
  {
    id: 'tabs',
    name: 'Tabs',
    summary:
      'Standard tabs: unselected labels `text-subtle`, selected `text-default` with an `action-primary` indicator, hover a veil. Block tabs are a sunken track with a raised selected tab, in the page’s own mode.',
    variants: [
      {
        name: 'Standard',
        on: 'surface-default',
        slots: [
          {
            slot: 'Label',
            kind: 'text',
            legacy: 'text',
            role: 'text-subtle',
          },
          {
            slot: 'Selected label',
            kind: 'text',
            legacy: 'text (bold)',
            role: 'text-default',
          },
          {
            slot: 'Indicator',
            kind: 'border',
            legacy: 'primary',
            role: 'action-primary',
          },
          {
            slot: 'Baseline',
            kind: 'border',
            legacy: 'text / border-primary',
            role: 'border-subtle',
          },
          {
            slot: 'Hover',
            kind: 'veil',
            legacy: 'background-selected',
            role: 'state-hover',
          },
        ],
      },
      {
        name: 'Block',
        slots: [
          {
            slot: 'Container',
            kind: 'fill',
            legacy: 'background-contrast in navy-800 (dark)',
            role: 'surface-sunken',
          },
          {
            slot: 'Selected tab',
            kind: 'fill',
            legacy: 'background',
            role: 'surface-raised',
          },
          {
            slot: 'Label',
            kind: 'text',
            legacy: 'auto (Background)',
            role: 'text-default',
          },
        ],
      },
    ],
    shared: [
      {
        slot: 'Focus ring',
        kind: 'border',
        legacy: 'primary',
        role: 'action-primary',
      },
    ],
  },
  {
    id: 'pagination',
    name: 'Pagination',
    summary:
      'Selected page is `state-selected` plus `border-strong`; hover is a veil.',
    variants: [
      {
        name: 'Page buttons',
        on: 'surface-default',
        slots: [
          {
            slot: 'Label',
            kind: 'text',
            legacy: 'text',
            role: 'text-default',
          },
          {
            slot: 'Hover (stroke)',
            kind: 'text',
            legacy: 'primary',
            role: 'action-primary',
          },
          {
            slot: 'Hover (text)',
            kind: 'veil',
            legacy: 'background-selected',
            role: 'state-hover',
          },
          {
            slot: 'Selected',
            kind: 'veil',
            legacy: 'background-selected',
            role: 'state-selected',
          },
          {
            slot: 'Selected border',
            kind: 'border',
            legacy: 'currentColor (text)',
            role: 'border-strong',
          },
          {
            slot: 'Focus ring',
            kind: 'border',
            legacy: 'border-primary',
            role: 'action-primary',
          },
          {
            slot: 'Disabled',
            kind: 'text',
            legacy: 'text-disabled',
            role: 'action-disabled',
          },
        ],
      },
    ],
  },
  {
    id: 'breadcrumbs',
    name: 'Breadcrumbs',
    summary:
      'Links follow the interface Anchor; the separator is `text-subtle`.',
    variants: [
      {
        name: 'Trail',
        on: 'surface-default',
        slots: [
          {
            slot: 'Link',
            kind: 'text',
            legacy: 'text',
            role: 'text-default',
          },
          {
            slot: 'Link hover',
            kind: 'text',
            legacy: 'primary',
            role: 'action-primary',
          },
          {
            slot: 'Current',
            kind: 'text',
            legacy: 'inherit',
            role: 'text-default',
          },
          {
            slot: 'Separator',
            kind: 'text',
            legacy: 'inherit',
            role: 'text-subtle',
          },
        ],
      },
    ],
  },
  {
    id: 'progress',
    name: 'ProgressBar / Loading',
    summary:
      'Every bar is `text-default` on a sunken track, and the navy edge goes away. The `blue` and `yellow` variants are removed with the `variant` prop. The label is two-tone: `text-inverse` where it sits on the bar, `text-default` where it sits on the track.',
    variants: [
      {
        name: 'Bar',
        slots: [
          {
            slot: 'Bar',
            kind: 'fill',
            legacy: 'text',
            role: 'text-default',
          },
          {
            slot: 'Bar label',
            kind: 'text',
            legacy: 'background',
            role: 'text-inverse',
            note: 'Clipped to the bar.',
          },
        ],
      },
      {
        name: 'Blue, Yellow',
        slots: [
          {
            slot: 'Bar',
            kind: 'fill',
            legacy: 'blue / yellow',
            role: 'text-default',
            note: 'Removed: the default bar.',
          },
          {
            slot: 'Bar label',
            kind: 'text',
            legacy: 'white / navy',
            role: 'text-inverse',
          },
        ],
      },
      {
        name: 'Track',
        slots: [
          {
            slot: 'Track',
            kind: 'fill',
            legacy: 'none (currentColor border)',
            role: 'surface-sunken',
          },
          {
            slot: 'Track border',
            kind: 'border',
            legacy: 'currentColor',
            role: 'border-default',
          },
          {
            slot: 'Track label',
            kind: 'text',
            legacy: 'background',
            role: 'text-default',
            note: 'Clipped to the track, so a label crossing the bar edge clears on both sides.',
          },
        ],
      },
      {
        name: 'Shimmer',
        slots: [
          {
            slot: 'Base',
            kind: 'fill',
            legacy: 'background-disabled @ 0.5',
            role: 'surface-sunken',
          },
          {
            slot: 'Sweep',
            kind: 'veil',
            legacy: 'rgba black/white @ 0.2',
            role: 'surface-raised',
          },
        ],
      },
    ],
    shared: [
      {
        slot: 'Bar edge',
        kind: 'border',
        legacy: 'navy',
        role: 'inherit',
        note: 'Dropped.',
      },
      {
        slot: 'Spinner',
        kind: 'icon',
        legacy: 'currentColor',
        role: 'inherit',
      },
    ],
  },
];
