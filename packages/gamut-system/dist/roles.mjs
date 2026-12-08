//#region src/roles.ts
const MODES = ["light", "dark"];
const at = (slot, grade) => ({ ref: {
	slot,
	grade
} });
const boundary = (ref) => ({ ref });
const veil = (slot, grade, alpha) => ({
	ref: {
		slot,
		grade
	},
	alpha
});
const STATE_ALPHA = {
	"state-hover": .06,
	"state-pressed": .09,
	"state-selected": .08
};
const SHADOW_ALPHA = {
	"shadow-key": {
		light: .16,
		dark: .32
	},
	"shadow-ambient": {
		light: .12,
		dark: .24
	},
	"shadow-scrim": {
		light: .6,
		dark: .6
	}
};
const FALLOFF = [
	[0, .45],
	[16, .43],
	[36, .24],
	[56, .11],
	[76, .04],
	[100, 0]
];
const ELEVATION = [
	"surface-sunken",
	"surface-default",
	"surface-raised"
];
const ALL_SURFACES = [
	...ELEVATION,
	"surface-success",
	"surface-warning",
	"surface-error"
];
const AA_TEXT = 4.5;
const AA_NON_TEXT = 3;
const ROLES = [
	{
		token: "surface-sunken",
		group: "surface",
		light: at("neutral-light", 200),
		dark: boundary("black"),
		usage: "Wells, insets, code blocks — anything recessed into the page."
	},
	{
		token: "surface-default",
		group: "surface",
		light: at("neutral-light", 100),
		dark: at("neutral-dark", 1100),
		usage: "The page background — the base every other surface elevates from."
	},
	{
		token: "surface-raised",
		group: "surface",
		light: boundary("white"),
		dark: at("neutral-dark", 1e3),
		usage: "The lighter surface step, not a depth: cards, menus, dialogs, fields, and flat bordered sections. Shadow, not the fill, says how high something sits."
	},
	{
		token: "surface-success",
		group: "surface",
		light: at("success", 200),
		dark: at("success", 1e3),
		usage: "The success tint behind an alert or inline confirmation."
	},
	{
		token: "surface-warning",
		group: "surface",
		light: at("warning", 200),
		dark: at("warning", 1e3),
		usage: "The warning tint behind an alert or inline caution."
	},
	{
		token: "surface-error",
		group: "surface",
		light: at("danger", 200),
		dark: at("danger", 1e3),
		usage: "The error tint behind an alert or inline validation message."
	},
	{
		token: "surface-brand",
		group: "surface",
		light: at("neutral-light", 100),
		dark: at("neutral-dark", 1100),
		usage: "The two-color brand gradient. The color is the flat fallback; the gradient ships as --gradient-surface-brand.",
		gradient: {
			light: { circles: [{
				ref: {
					slot: "accent",
					grade: 300
				},
				radius: .85,
				at: "100% -5%"
			}, {
				ref: {
					slot: "primary",
					grade: 300
				},
				radius: 1.21,
				at: "5% 100%"
			}] },
			dark: { circles: [{
				ref: {
					slot: "accent",
					grade: 900
				},
				radius: .85,
				at: "100% -5%"
			}, {
				ref: {
					slot: "primary",
					grade: 900
				},
				radius: 1.21,
				at: "5% 100%"
			}] }
		}
	},
	{
		token: "surface-brand-subtle",
		group: "surface",
		light: at("neutral-light", 100),
		dark: at("neutral-dark", 1100),
		usage: "The one-color brand gradient, for backgrounds behind real text. Ships as --gradient-surface-brand-subtle.",
		gradient: {
			light: { circles: [{
				ref: {
					slot: "primary",
					grade: 300
				},
				radius: .78,
				at: "50% -10%"
			}] },
			dark: { circles: [{
				ref: {
					slot: "primary",
					grade: 900
				},
				radius: .78,
				at: "50% -10%"
			}] }
		}
	},
	{
		token: "text-default",
		group: "text",
		light: at("neutral-dark", 1e3),
		dark: at("neutral-light", 200),
		usage: "Body copy and headings.",
		floor: AA_TEXT,
		against: ALL_SURFACES
	},
	{
		token: "text-subtle",
		group: "text",
		light: at("neutral-dark", 800),
		dark: at("neutral-light", 400),
		usage: "Secondary text — descriptions, metadata, helper copy.",
		floor: AA_TEXT,
		against: ALL_SURFACES
	},
	{
		token: "text-inverse",
		group: "text",
		light: at("neutral-light", 200),
		dark: at("neutral-dark", 1e3),
		usage: "Labels on a filled control — action-primary, -neutral, -danger.",
		floor: AA_TEXT,
		against: [
			"action-primary",
			"action-neutral",
			"action-danger"
		]
	},
	{
		token: "text-success",
		group: "text",
		light: at("success", 900),
		dark: at("success", 300),
		usage: "Success text and icons.",
		floor: AA_TEXT,
		against: [...ELEVATION, "surface-success"]
	},
	{
		token: "text-warning",
		group: "text",
		light: at("warning", 900),
		dark: at("warning", 300),
		usage: "Warning text and icons. Always with an icon.",
		floor: AA_TEXT,
		against: [...ELEVATION, "surface-warning"]
	},
	{
		token: "text-error",
		group: "text",
		light: at("danger", 900),
		dark: at("danger", 300),
		usage: "Error text and icons.",
		floor: AA_TEXT,
		against: [...ELEVATION, "surface-error"]
	},
	{
		token: "border-strong",
		group: "border",
		light: at("neutral-dark", 1100),
		dark: at("neutral-light", 100),
		usage: "Emphasis — an active field, a selected row.",
		floor: AA_NON_TEXT,
		against: ALL_SURFACES
	},
	{
		token: "border-default",
		group: "border",
		light: at("neutral-dark", 600),
		dark: at("neutral-light", 600),
		usage: "Any border that carries meaning — control outlines, field borders.",
		floor: AA_NON_TEXT,
		against: ALL_SURFACES
	},
	{
		token: "border-subtle",
		group: "border",
		light: at("neutral-dark", 300),
		dark: at("neutral-light", 900),
		usage: "Decorative hairlines — table rules, dividers. Contrast-exempt."
	},
	...["primary", "danger"].flatMap((slot) => {
		const token = slot === "primary" ? "action-primary" : "action-danger";
		return [
			{
				token,
				group: "action",
				light: at(slot, 800),
				dark: at(slot, 400),
				usage: slot === "primary" ? "Primary interactive fills, strokes, links and focus rings." : "Destructive actions — delete, remove, revoke.",
				floor: AA_NON_TEXT,
				against: ELEVATION
			},
			{
				token: `${token}-hover`,
				group: "action",
				light: at(slot, 900),
				dark: at(slot, 300),
				usage: `Hover for ${token}.`,
				floor: AA_NON_TEXT,
				against: ELEVATION
			},
			{
				token: `${token}-pressed`,
				group: "action",
				light: at(slot, 1e3),
				dark: at(slot, 200),
				usage: `Pressed for ${token}.`,
				floor: AA_NON_TEXT,
				against: ELEVATION
			}
		];
	}),
	{
		token: "action-neutral",
		group: "action",
		light: at("neutral-dark", 1e3),
		dark: at("neutral-light", 200),
		usage: "The neutral action fill. Button variant=\"secondary\" resolves here.",
		floor: AA_NON_TEXT,
		against: ELEVATION
	},
	{
		token: "action-neutral-hover",
		group: "action",
		light: at("neutral-dark", 1100),
		dark: at("neutral-light", 100),
		usage: "Hover for action-neutral.",
		floor: AA_NON_TEXT,
		against: ELEVATION
	},
	{
		token: "action-neutral-pressed",
		group: "action",
		light: boundary("black"),
		dark: boundary("white"),
		usage: "Pressed for action-neutral.",
		floor: AA_NON_TEXT,
		against: ELEVATION
	},
	{
		token: "action-disabled",
		group: "action",
		light: at("neutral-light", 400),
		dark: at("neutral-dark", 800),
		usage: "The disabled fill for every action variant. Contrast-exempt (inactive control)."
	},
	...Object.keys(STATE_ALPHA).map((token) => ({
		token,
		group: "state",
		light: veil("primary", 600, STATE_ALPHA[token]),
		dark: veil("primary", 600, STATE_ALPHA[token]),
		usage: {
			"state-hover": "Rest → hover on rows, tabs, chips, menu items.",
			"state-pressed": "Hover → pressed on the same elements.",
			"state-selected": "The persistent \"this one is chosen\" tint."
		}[token]
	})),
	...[
		[at("primary", 800), at("primary", 500)],
		[at("accent", 700), at("accent", 500)],
		[at("warning", 700), at("warning", 400)],
		[at("accent-alt", 600), at("accent-alt", 600)],
		[at("success", 600), at("success", 300)],
		[at("danger", 600), at("danger", 600)],
		[at("neutral-dark", 1e3), at("neutral-dark", 500)],
		[at("neutral-light", 600), at("neutral-light", 600)]
	].map(([light, dark], i) => ({
		token: `viz-${i + 1}`,
		group: "viz",
		light,
		dark,
		usage: `Categorical series ${i + 1}.`,
		floor: AA_NON_TEXT,
		against: ["surface-default"]
	})),
	...[
		[600, 600],
		[700, 500],
		[800, 400],
		[900, 300]
	].map(([light, dark], i) => ({
		token: `viz-seq-${i + 1}`,
		group: "viz",
		light: at("primary", light),
		dark: at("primary", dark),
		usage: `Sequential step ${i + 1}, low to high.`,
		floor: AA_NON_TEXT,
		against: ["surface-default"]
	})),
	{
		token: "shadow-key",
		group: "shadow",
		light: veil("neutral-dark", 1100, SHADOW_ALPHA["shadow-key"].light),
		dark: {
			ref: "black",
			alpha: SHADOW_ALPHA["shadow-key"].dark
		},
		usage: "The tight, darker layer of an elevation shadow. Box-shadow color only; the elevation supplies offset and blur."
	},
	{
		token: "shadow-ambient",
		group: "shadow",
		light: veil("neutral-dark", 1100, SHADOW_ALPHA["shadow-ambient"].light),
		dark: {
			ref: "black",
			alpha: SHADOW_ALPHA["shadow-ambient"].dark
		},
		usage: "The wide, soft layer of an elevation shadow, always paired with shadow-key. Transparent where a brand has no soft falloff."
	},
	{
		token: "shadow-scrim",
		group: "shadow",
		light: {
			ref: "black",
			alpha: SHADOW_ALPHA["shadow-scrim"].light
		},
		dark: {
			ref: "black",
			alpha: SHADOW_ALPHA["shadow-scrim"].dark
		},
		usage: "The scrim behind modals and dialogs. Mode-independent."
	}
];
const ROLE_TOKENS = [
	"surface-sunken",
	"surface-default",
	"surface-raised",
	"surface-success",
	"surface-warning",
	"surface-error",
	"surface-brand",
	"surface-brand-subtle",
	"text-default",
	"text-subtle",
	"text-inverse",
	"text-success",
	"text-warning",
	"text-error",
	"border-strong",
	"border-default",
	"border-subtle",
	"action-primary",
	"action-primary-hover",
	"action-primary-pressed",
	"action-danger",
	"action-danger-hover",
	"action-danger-pressed",
	"action-neutral",
	"action-neutral-hover",
	"action-neutral-pressed",
	"action-disabled",
	"state-hover",
	"state-pressed",
	"state-selected",
	"viz-1",
	"viz-2",
	"viz-3",
	"viz-4",
	"viz-5",
	"viz-6",
	"viz-7",
	"viz-8",
	"viz-seq-1",
	"viz-seq-2",
	"viz-seq-3",
	"viz-seq-4",
	"shadow-key",
	"shadow-ambient",
	"shadow-scrim"
];
const roleFor = (token) => ROLES.find((r) => r.token === token);
//#endregion
export { FALLOFF, MODES, ROLES, ROLE_TOKENS, SHADOW_ALPHA, STATE_ALPHA, roleFor };

//# sourceMappingURL=roles.mjs.map