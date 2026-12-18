import type { Manifest, PropChange } from '../../lib/manifest';
import { manifest as scopeSwapManifest } from '../scope-swap/manifest';

/*
  Elevation is a surface's layer (its z-index) and its depth (its shadow).
  Both moved onto named scales: z-index onto `zIndexes`, and shadows onto
  `depth`, which replaces the `elevation` theme scale. Every entry uses the
  NEW package name: this preset runs on code that already imports
  @skillsoft/gamut. Consumers still on @codecademy/gamut run scope-swap first.
*/

const Z_INDEX_SCALE =
  'underlay -100, base 0, foreground 100, floating 200, appBar 300, flyout 400, modal 500, popover 600, topmost 700';

const RAW_Z_INDEX = `Gamut's layers moved from single digits to the zIndexes scale (${Z_INDEX_SCALE}), so a raw number now sits below Gamut's foreground layer, and below any zIndex this codemod converted to a token. Use a token name (zIndex="modal"), or offset one (zIndex={zIndexes.modal + 1}).`;

const RAW_Z_INDEX_STYLE = `Gamut's layers moved from single digits to the zIndexes scale (${Z_INDEX_SCALE}), so a raw number now sits below Gamut's foreground layer. In Gamut's css() or a system prop, use a token name (zIndex: 'modal'). In plain Emotion or CSS, use the number (zIndex: zIndexes.modal).`;

/*
  The layers a raw number converts to on its own. Neither moves past a
  positive number, so nothing left raw beside them changes order. 1 is
  left alone: as foreground (100) it would jump above every raw 2 to 99
  near it.
*/
const SAFE_Z_INDEX_LAYERS: Record<string, string> = {
  '-1': 'underlay',
  '0': 'base',
};

// The layers Gamut drew at these numbers before the scale.
const Z_INDEX_LAYERS: Record<string, string> = {
  ...SAFE_Z_INDEX_LAYERS,
  '1': 'foreground',
};

const FOREGROUND_WAS = "Gamut's foreground layer, which was 1, is 100 now";

const FOREGROUND_RISK =
  'foreground would lift it above any raw zIndex from 2 to 99 that it stacks with, such as a sibling at 2 or a header at 14. Move it to foreground only together with those numbers.';

const FOREGROUND_NOTE = `${FOREGROUND_WAS}. It was left at 1 because ${FOREGROUND_RISK}`;

const Z_INDEX_VALUES: Record<string, number> = {
  underlay: -100,
  base: 0,
  foreground: 100,
};

/*
  Old Gamut layers -> tokens. Gamut drew underlays at -1 and the ground at
  0, so those numbers become underlay and base. Anything else warns: a
  token lifts a number far above the raw numbers it stacked with.
*/
const zIndex = (values: Record<string, string> = {}): PropChange => ({
  values: { ...SAFE_Z_INDEX_LAYERS, ...values },
  // BodyPortal maps its own 1, its old default.
  notes: '1' in values ? {} : { '1': FOREGROUND_NOTE },
  otherNumbers: RAW_Z_INDEX,
  hint: `If it holds a number, check it against the new scale: ${RAW_Z_INDEX}`,
  trustedRoots: ['zIndexes', 'elements', 'theme'],
});

// Overlay, Modal and Dialog shared one portal at 3.
const overlayZIndex = zIndex({ '3': 'modal' });

const PATTERN_REMOVED =
  'Card no longer draws a pattern underlay, so the shadow was dropped and the card renders without the pattern.';

const SHADOW_HINT =
  "Card's shadow prop is now a boolean outline prop: pass outline where the value was 'outline', and drop it otherwise. patternLeft and patternRight have no replacement. If the value comes from your own prop typed as Card's shadow, retype that prop too.";

const DEPTH_NOTE =
  "Shadows moved to theme.depth: rest-shadow is theme.depth.low and hover-shadow is theme.depth['low-hover']. The transforms have no replacement. themed() can't read depth, so read it from the theme: ({ theme }) => theme.depth.low.";

const TRANSFORM_NOTE =
  'Depth only holds shadows. Original Codecademy lifted hovered cards with translate(4px, -4px), or translate(-4px, -4px) mirrored, and the other themes did not move them. Write the transform yourself if you still want it.';

export const manifest: Manifest = {
  ...scopeSwapManifest,
  componentProps: {
    package: '@skillsoft/gamut',
    components: {
      Card: {
        shadow: {
          replace: {
            outline: 'outline',
            none: null,
            patternLeft: null,
            patternRight: null,
            false: null,
          },
          dynamic: (value) => `outline={${value} === 'outline'}`,
          notes: {
            patternLeft: PATTERN_REMOVED,
            patternRight: PATTERN_REMOVED,
          },
          hint: SHADOW_HINT,
        },
        pattern: {
          removed:
            'Card no longer draws a pattern underlay. A pattern declared or imported only for this prop is removed too.',
        },
      },
      // BodyPortal defaulted to 1. Popover portaled at 5 and Toaster at 4.
      BodyPortal: {
        zIndex: zIndex({
          '1': 'floating',
          '3': 'modal',
          '4': 'topmost',
          '5': 'popover',
        }),
      },
      Overlay: { zIndex: overlayZIndex },
      Modal: { zIndex: overlayZIndex },
      Dialog: { zIndex: overlayZIndex },
      /*
        The menu sat at 2. It portals to document.body now, at popover
        (600) or higher, so any lower number acts like the default.
      */
      SelectDropdown: {
        zIndex: {
          // No token conversions: numbers under the floor drop, others warn.
          values: {},
          floor: {
            value: 600,
            quiet: ['2'],
            note: "SelectDropdown's menu portals to document.body, and popover (600) is its lowest layer, so a lower number has no effect. The menu now opens over sticky headers and the Modal or Flyout it sits in, even where the old number kept it under one.",
          },
          otherNumbers:
            'SelectDropdown\'s menu portals to document.body at popover (600) by default. This number keeps it above that. Check it against topmost (700), where toasts sit, or use a token (zIndex="topmost").',
          hint: "If it holds a number, SelectDropdown's menu uses popover (600) as its lowest layer, so only a higher value changes anything.",
          trustedRoots: ['zIndexes', 'elements', 'theme'],
        },
      },
    },
    // The zIndex system prop, on Box and every other component that takes it.
    anyComponent: { zIndex: zIndex() },
    objectNumbers: [
      {
        keys: ['zIndex', 'z-index'],
        known: Z_INDEX_LAYERS,
        note: (value, token) => {
          if (!token) return RAW_Z_INDEX_STYLE;
          const swap = `In Gamut's css() or a system prop, use '${token}'. In plain Emotion or CSS, use zIndexes.${token}.`;
          if (token === 'foreground') {
            return `${FOREGROUND_WAS}, but ${FOREGROUND_RISK} ${swap}`;
          }
          return `Gamut's ${token} layer, which was ${value}, is ${Z_INDEX_VALUES[token]} now. ${swap}`;
        },
      },
    ],
  },
  themeKeys: [
    {
      packages: ['@skillsoft/gamut', '@emotion/'],
      from: 'elevation',
      to: 'depth',
      keys: {
        'rest-shadow': {
          to: 'low',
          note: "In Original Codecademy, low is a -4px offset where rest-shadow had no shadow. Use 'none' if the surface should stay flat at rest.",
        },
        'hover-shadow': { to: 'low-hover' },
        'hoverMirrored-shadow': {
          to: 'low-hover',
          note: 'Depth has no mirrored shadow. In Original Codecademy, low-hover falls to the left, where hoverMirrored-shadow fell to the right.',
        },
        'rest-transform': {
          to: null,
          note: 'It was none in every theme, so drop it.',
        },
        'hover-transform': { to: null, note: TRANSFORM_NOTE },
        'hoverMirrored-transform': { to: null, note: TRANSFORM_NOTE },
      },
      note: DEPTH_NOTE,
    },
  ],
  removedExports: [
    {
      package: '@skillsoft/gamut-styles',
      names: {
        boxShadow:
          // eslint-disable-next-line @skillsoft/gamut/no-raw-box-shadow -- warning text for an export name, not a style
          'Use the boxShadow prop or style key with a depth instead: boxShadow="medium", or css({ boxShadow: \'medium\' }). As a guide, depth 1 is low, 2 is medium, and 3 to 5 are high.',
        createShadow:
          'Read a shadow from theme.depth instead: low, low-hover, low-pressed, medium or high.',
        ShadowDepth:
          'Use DepthToken, the depth names (low, low-hover, low-pressed, medium, high).',
        coreElevation:
          "Original Codecademy's shadows are offsetDepth now. A brand theme takes it as createBrandTheme's depth option.",
        percipioElevation:
          "Percipio's soft shadows are softDepth now, createBrandTheme's default depth.",
        ElevationScale:
          'Use DepthScale, which holds one shadow string per depth.',
        ElevationState:
          'Use DepthToken. rest is low, hover is low-hover, and hoverMirrored has no equivalent.',
        ElevationStateStyles:
          'Depth holds only the shadow, so there is no replacement. Use a string for the shadow.',
        ElevationScaleFactory: 'Use DepthScaleFactory.',
      },
    },
  ],
};
