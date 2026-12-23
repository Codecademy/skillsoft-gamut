import { describe, expect, it } from 'vitest';

import { groupWarnings } from './warnings';

const SPLIT = (name: string) =>
  `'${name}' splits into surface-raised | surface-default.`;

describe('groupWarnings', () => {
  it('groups one rule across names, keeping each place’s name', () => {
    const groups = groupWarnings([
      {
        file: 'src/App.tsx',
        migration: 'color-roles',
        line: 27,
        message: SPLIT('background'),
      },
      {
        file: 'src/App.tsx',
        migration: 'color-roles',
        line: 9,
        message: SPLIT('background'),
      },
      {
        file: 'src/Card.tsx',
        migration: 'color-roles',
        line: 4,
        message: SPLIT('text'),
      },
    ]);
    expect(groups).toEqual([
      {
        migration: 'color-roles',
        template: '… splits into surface-raised | surface-default.',
        count: 3,
        files: [
          {
            file: 'src/App.tsx',
            places: [
              { line: 9, names: "'background'" },
              { line: 27, names: "'background'" },
            ],
          },
          { file: 'src/Card.tsx', places: [{ line: 4, names: "'text'" }] },
        ],
      },
    ]);
  });

  it('keeps different rule text apart', () => {
    const groups = groupWarnings([
      { file: 'a.tsx', migration: 'color-roles', line: 1, message: SPLIT('x') },
      { file: 'a.tsx', migration: 'color-roles', line: 2, message: 'other' },
    ]);
    expect(groups.map((g) => g.template)).toEqual([
      "'x' splits into surface-raised | surface-default.",
      'other',
    ]);
  });

  it('does not treat an apostrophe in prose as a name', () => {
    const groups = groupWarnings([
      {
        file: 'a.tsx',
        migration: 'color-roles',
        line: 1,
        message: "Check it, it can't be read.",
      },
    ]);
    expect(groups[0].template).toBe("Check it, it can't be read.");
    expect(groups[0].files[0].places[0].names).toBe('');
  });

  it('removes a leading file path from stylesheet warnings', () => {
    const file = '/repo/styles.module.scss';
    const groups = groupWarnings([
      {
        file,
        migration: 'color-roles-stylesheets',
        line: 3,
        message: `${file} ${SPLIT('background-hover')}`,
      },
      {
        file,
        migration: 'color-roles-stylesheets',
        line: 5,
        message: `${file} ${SPLIT('navy')}`,
      },
    ]);
    expect(groups).toHaveLength(1);
    expect(groups[0].count).toBe(2);
    expect(groups[0].files[0].places.map((p) => p.names)).toEqual([
      "'background-hover'",
      "'navy'",
    ]);
  });

  it('lists a place with no line by its file alone', () => {
    const groups = groupWarnings([
      { file: 'a.tsx', migration: 'deep-imports', message: 'no line' },
    ]);
    expect(groups[0].files).toEqual([
      { file: 'a.tsx', places: [{ line: undefined, names: '' }] },
    ]);
  });

  it('orders the largest groups first', () => {
    const groups = groupWarnings([
      { file: 'a.tsx', migration: 'one', line: 1, message: 'x' },
      { file: 'a.tsx', migration: 'two', line: 1, message: 'y' },
      { file: 'a.tsx', migration: 'two', line: 2, message: 'y' },
    ]);
    expect(groups.map((g) => g.migration)).toEqual(['two', 'one']);
  });

  it('keeps a rule’s own names in the template, and each place lists only its subject', () => {
    const groups = groupWarnings(
      [
        {
          file: 'a.tsx',
          migration: 'color-roles',
          line: 1,
          message:
            "'border-tertiary' splits into border-default | action-disabled. A disabled field keeps `border-subtle` and `border-strong`.",
        },
        {
          file: 'a.tsx',
          migration: 'color-roles',
          line: 9,
          message:
            "'border-secondary' splits into border-default | action-disabled. A disabled field keeps `border-subtle` and `border-strong`.",
        },
      ],
      new Set(['border-subtle', 'border-strong'])
    );
    expect(groups).toHaveLength(1);
    expect(groups[0].template).toBe(
      '… splits into border-default | action-disabled. A disabled field keeps `border-subtle` and `border-strong`.'
    );
    expect(groups[0].files[0].places).toEqual([
      { line: 1, names: "'border-tertiary'" },
      { line: 9, names: "'border-secondary'" },
    ]);
  });

  it('templates a name that a later part of the message repeats', () => {
    const groups = groupWarnings([
      {
        file: 'a.tsx',
        migration: 'color-roles',
        line: 1,
        message:
          "'navy-900' is an old palette color with no role of its own, used as the `borderColor` prop.",
      },
      {
        file: 'a.tsx',
        migration: 'color-roles',
        line: 2,
        message:
          "'blue-300' is an old palette color with no role of its own, used as the `color` prop.",
      },
    ]);
    expect(groups).toHaveLength(1);
    expect(groups[0].template).toBe(
      '… is an old palette color with no role of its own, used as the … prop.'
    );
    expect(groups[0].files[0].places).toEqual([
      { line: 1, names: "'navy-900', `borderColor`" },
      { line: 2, names: "'blue-300', `color`" },
    ]);
  });

  it('keeps a one-place message whole, with no names to vary', () => {
    const groups = groupWarnings([
      {
        file: 'a.tsx',
        migration: 'color-roles',
        line: 1,
        message:
          "addColorModes sets 'secondary', 'background', 'text'. Those are old color names, not roles.",
      },
    ]);
    expect(groups[0].template).toBe(
      "addColorModes sets 'secondary', 'background', 'text'. Those are old color names, not roles."
    );
    expect(groups[0].files[0].places[0].names).toBe('');
  });

  it('keeps role names in the template when they are passed as kept', () => {
    const groups = groupWarnings(
      [
        {
          file: 'a.tsx',
          migration: 'color-roles',
          line: 1,
          message:
            "'border-tertiary' splits into 'border-default' | 'action-disabled'.",
        },
      ],
      new Set(['border-default', 'action-disabled'])
    );
    expect(groups[0].template).toBe(
      "'border-tertiary' splits into 'border-default' | 'action-disabled'."
    );
  });

  it('keeps a name that is the same in every place, and templates the one that differs', () => {
    const groups = groupWarnings([
      {
        file: 'tsconfig.node.json',
        migration: 'tsconfig-dom',
        line: 3,
        message: "Add 'dom' to lib, then 'dark' is read here.",
      },
      {
        file: 'tsconfig.web.json',
        migration: 'tsconfig-dom',
        line: 4,
        message: "Add 'dom' to lib, then 'light' is read here.",
      },
    ]);
    expect(groups).toHaveLength(1);
    expect(groups[0].template).toBe("Add 'dom' to lib, then … is read here.");
    expect(groups[0].files.map((f) => f.places[0].names)).toEqual([
      "'dark'",
      "'light'",
    ]);
  });

  it('keeps a single tsconfig-dom warning whole, with its dom names in the template', () => {
    const groups = groupWarnings([
      {
        file: 'tsconfig.node.json',
        migration: 'tsconfig-dom',
        line: 3,
        message:
          'Gamut\'s root import used to bring DOM types in; add "dom" to "lib" if type-checking now fails.',
      },
    ]);
    expect(groups[0].template).toContain('add "dom" to "lib"');
    expect(groups[0].files[0].places[0].names).toBe('');
  });

  it('keeps a single dark-mode warning whole, with its mode in the template', () => {
    const groups = groupWarnings([
      {
        file: 'routes.tsx',
        migration: 'color-roles-themes',
        line: 3,
        message:
          'platformTheme started in dark mode. Wrap it in <ColorMode mode="dark">, then delete this comment.',
      },
    ]);
    expect(groups[0].template).toContain('<ColorMode mode="dark">');
    expect(groups[0].files[0].places[0].names).toBe('');
  });
});

describe('groupWarnings with templates on one line', () => {
  const TEMPLATE = (t: string, values: string) =>
    `This template \`${t}\` builds old alignment values (${values}), so it was not converted. Check which ones it can produce, then update it by hand.`;

  it('names each template in its place line', () => {
    const [group] = groupWarnings([
      {
        file: 'useDynamicPopoverPosition.ts',
        migration: 'prop-values',
        line: 79,
        message: TEMPLATE('top-${side}', "'top-left', 'top-right'"),
      },
      {
        file: 'useDynamicPopoverPosition.ts',
        migration: 'prop-values',
        line: 79,
        message: TEMPLATE('bottom-${side}', "'bottom-left', 'bottom-right'"),
      },
    ]);
    expect(group.files[0].places).toEqual([
      { line: 79, names: "`top-${side}`, 'top-left', 'top-right'" },
      { line: 79, names: "`bottom-${side}`, 'bottom-left', 'bottom-right'" },
    ]);
  });
});
