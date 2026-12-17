import { Box, Text } from '@skillsoft/gamut';

const Local = ({ fontSize }: { fontSize: number }) => <span>{fontSize}</span>;

export const Page = ({ big }: { big: boolean }) => (
  <Box>
    <Text as="h1" fontSize={62}>Title</Text>
    <Text fontSize={{ _: 14, lg: 28 }}>Responsive</Text>
    <Text fontSize={[14, 16, 24, 28, 46, 62]}>Array</Text>
    <Text fontSize={big ? 24 : 14}>Ternary</Text>
    <Local fontSize={22} />
    <Text fontSize={12}>New step</Text>
  </Box>
);
