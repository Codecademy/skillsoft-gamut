import { Card } from '@skillsoft/gamut';

export const Svg = () => <svg /* color-roles: 'navy-800' is an old palette color with no role of its own, used as a CSS variable. Pick the role for its job: the Color system page in the Gamut docs, “Pick a role by its job”, or the component map in @skillsoft/gamut-codemods (dist/presets/color-roles/componentMap.js). */ fill="var(--color-navy-800)" />;
export const L = () => <Card /* color-roles: Card's 'hyper' variant was a dark card. It becomes 'brand', which follows the page and renders light. If it should stay dark, wrap it in <ColorMode mode="dark">. */ variant={'default' || 'brand'} />;
export const M = ({ tone }: { tone: string }) => <Card variant={tone || 'default'} />;
