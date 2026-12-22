import { Box, Text } from '@skillsoft/gamut';

const Local = ({ fontSize }: { fontSize: number }) => <span>{fontSize}</span>;

export const Page = ({ big }: { big: boolean }) => (
  <Box>
    <Text as="h1" fontSize={64}>Title</Text>
    <Text fontSize={{ _: 14, lg: 26 }}>Responsive</Text>
    <Text fontSize={[14, 16, 22, 26, 44, 64]}>Array</Text>
    <Text fontSize={big ? 22 : 14}>Ternary</Text>
    <Local fontSize={22} />
    <Text fontSize={12}>New step</Text>
  </Box>
);
