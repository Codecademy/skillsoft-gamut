import { Badge as CodecademyBadge } from '@codecademy/gamut';
import { ContentContainer, FillButton as Btn } from '@skillsoft/gamut';

const Button = (props: { size: string }) => <span {...props} />;

export const Scoped = () => (
  <>
    <Btn size="small">Aliased</Btn>
    <Button size="small" />
    <ContentContainer size="small" />
    <CodecademyBadge size="base" />
  </>
);
