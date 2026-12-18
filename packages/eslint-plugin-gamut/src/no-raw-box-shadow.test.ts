import { TSESLint } from '@typescript-eslint/utils';

import rule from './no-raw-box-shadow';

const ruleTester = new TSESLint.RuleTester({
  parser: require.resolve('@typescript-eslint/parser'),
  parserOptions: {
    ecmaFeatures: {
      jsx: true,
    },
  },
});

ruleTester.run('no-raw-box-shadow', rule, {
  valid: [
    `<Box boxShadow="medium" />;`,
    `<Box boxShadow={'low-hover'} />;`,
    `const styles = { boxShadow: 'high' };`,
    `const styles = { boxShadow: 'none' };`,
    `const styles = { 'box-shadow': 'inherit' };`,
    `const styles = { boxShadow: theme.depth.low };`,
    `const styles = { boxShadow: \`\${theme.depth.low}\` };`,
    `<Box boxShadow={depth} />;`,
    `const styles = { boxShadow: '0 0 0 1px currentColor' };`,
    `const styles = { boxShadow: \`inset 0 0 0 1px \${theme.colors['text-error']}\` };`,
    `const styles = { boxShadow: \`0 0 0 1px \${theme.colors['action-primary']} inset\` };`,
    `const styles = { boxShadow: '0 0 0 1px red, 0 0 0 3px rgba(0, 0, 0, 0.5)' };`,
    `const styles = { padding: '0 2px 4px black' };`,
    `<Box p="0 2px 4px black" />;`,
    `<svg xlink:href="#icon" />;`,
    `<Box boxShadow />;`,
    `const styles = { boxShadow: 'var(--focus-shadow)' };`,
    `const styles = { boxShadow: 'var(--ring), var(--lift)' };`,
    `<Box boxShadow="var(--x)" />;`,
    `const styles = { boxShadow: '0 0 0 1px rgb(0 0 0 / 50%)' };`,
    `const styles = { boxShadow: 'inset 0 0 0 1px hsl(0deg 0% 0% / 0.5)' };`,
    `const styles = { boxShadow: \`0 0 0 1px color-mix(in srgb, \${color} 40%, transparent)\` };`,
  ],
  invalid: [
    {
      code: `<Box boxShadow="0 2px 4px black" />;`,
      errors: [{ messageId: 'noRawBoxShadow' }],
    },
    {
      code: `<Box boxShadow={'0 2px 4px black'} />;`,
      errors: [{ messageId: 'noRawBoxShadow' }],
    },
    {
      code: `const styles = { boxShadow: '-4px 4px 0 0 black' };`,
      errors: [{ messageId: 'noRawBoxShadow' }],
    },
    {
      code: `const styles = { 'box-shadow': '0 8px 24px rgba(0, 0, 0, 0.2)' };`,
      errors: [{ messageId: 'noRawBoxShadow' }],
    },
    {
      code: `const styles = { boxShadow: \`-\${OFFSET}px \${OFFSET}px \${color}\` };`,
      errors: [{ messageId: 'noRawBoxShadow' }],
    },
    {
      code: `const styles = { boxShadow: '0 0 0 1px red, 0 2px 4px black' };`,
      errors: [{ messageId: 'noRawBoxShadow' }],
    },
    {
      code: `const styles = { boxShadow: '0 2px 4px rgb(0 0 0 / 50%)' };`,
      errors: [{ messageId: 'noRawBoxShadow' }],
    },
    {
      code: `const styles = { boxShadow: '0 2px 4px var(--shadow-color)' };`,
      errors: [{ messageId: 'noRawBoxShadow' }],
    },
  ],
});
