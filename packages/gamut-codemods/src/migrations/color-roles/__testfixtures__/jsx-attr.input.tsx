import { Card } from '@skillsoft/gamut';

export const Svg = () => <svg fill="var(--color-navy-800)" />;
export const L = () => <Card variant={'white' || 'hyper'} />;
export const M = ({ tone }: { tone: string }) => <Card variant={tone || 'white'} />;
