import { Card } from '@skillsoft/gamut';

export const Svg = () => <svg /* color-roles: 'navy-800' is an old palette color with no role of its own, used as a CSS variable. Pick the role from design's component map (@skillsoft/gamut-system src/migration.ts, COMPONENTS). */ fill="var(--color-navy-800)" />;
export const L = () => <Card /* color-roles: Card's 'hyper' variant was a dark card. It becomes 'brand', which follows the page and renders light. If it should stay dark, wrap it in <ColorMode mode="dark" bg="surface-default">. */ variant={'default' || 'brand'} />;
export const M = ({ tone }: { tone: string }) => <Card variant={tone || 'default'} />;
