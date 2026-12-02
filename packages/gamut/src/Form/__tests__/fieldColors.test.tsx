import { matchers } from '@emotion/jest';
import { GamutProvider, skillsoftTheme } from '@skillsoft/gamut-styles';
import { getByText, render } from '@testing-library/react';
import type * as React from 'react';
import { describe, expect, it } from 'vitest';

import { DatePicker, DatePickerInput } from '../../DatePicker';
import { FormGroupDescription } from '../elements/FormGroupDescription';
import { Checkbox } from '../inputs/Checkbox';
import { Input } from '../inputs/Input';
import { Select } from '../inputs/Select';
import { TextArea } from '../inputs/TextArea';

expect.extend(matchers);

const renderIn = (ui: React.ReactElement) =>
  render(
    <GamutProvider theme={skillsoftTheme} useCache={false} useGlobals={false}>
      {ui}
    </GamutProvider>
  ).container;

const role = (name: string) => `var(--color-${name})`;

/* Design's field map, and design's "inputs use surface-raised". */
describe('field colors', () => {
  it.each([
    ['Input', <Input htmlFor="a" key="a" name="a" />, 'input'],
    ['TextArea', <TextArea htmlFor="b" key="b" name="b" />, 'textarea'],
    [
      'Select',
      <Select htmlFor="c" key="c" name="c" options={['x']} />,
      'select',
    ],
  ])('%s fills with surface-raised', (_, ui, tag) => {
    const el = renderIn(ui).querySelector(tag)!;
    expect(el).toHaveStyleRule('background-color', role('surface-raised'));
  });

  it('gives the placeholder text-subtle', () => {
    const el = renderIn(<Input htmlFor="d" name="d" />).querySelector('input')!;
    expect(el).toHaveStyleRule('color', role('text-subtle'), {
      target: '::placeholder',
    });
  });

  it('draws an error as a 2px text-error outline at rest', () => {
    const el = renderIn(<Input error htmlFor="e" name="e" />).querySelector(
      'input'
    )!;
    expect(el).toHaveStyleRule('border-color', role('text-error'));
    expect(el).toHaveStyleRule(
      'box-shadow',
      `inset 0 0 0 1px ${role('text-error')}`
    );
  });

  it.each([
    ['Input', <Input disabled htmlFor="g" key="g" name="g" />, 'input'],
    [
      'TextArea',
      <TextArea disabled htmlFor="h" key="h" name="h" />,
      'textarea',
    ],
    [
      'Select',
      <Select disabled htmlFor="i" key="i" name="i" options={['x']} />,
      'select',
    ],
  ])(
    'drops a disabled %s to surface-sunken with an action-disabled outline and value',
    (_, ui, tag) => {
      const el = renderIn(ui).querySelector(tag)!;
      const disabled = { target: /:disabled$/ };
      expect(el).toHaveStyleRule(
        'background-color',
        role('surface-sunken'),
        disabled
      );
      expect(el).toHaveStyleRule(
        'border-color',
        role('action-disabled'),
        disabled
      );
      expect(el).toHaveStyleRule('color', role('action-disabled'), disabled);
    }
  );

  it('fills an unchecked checkbox with surface-raised', () => {
    const container = renderIn(
      <Checkbox htmlFor="f" label="Agree" name="f" onChange={() => {}} />
    );
    const box = container.querySelector('label > div')!;
    expect(box).toHaveStyleRule('background-color', role('surface-raised'));
  });

  it('sets a FormGroup description in text-subtle', () => {
    const el = renderIn(<FormGroupDescription>Help</FormGroupDescription>)
      .firstElementChild!;
    expect(el).toHaveStyleRule('color', role('text-subtle'));
  });

  it('draws a disabled DatePicker field in action-disabled', () => {
    const container = renderIn(
      <DatePicker
        mode="single"
        selectedDate={new Date(2026, 11, 1)}
        onSelected={() => {}}
      >
        <DatePickerInput disabled label="Date" />
      </DatePicker>
    );
    const disabled = { target: /\[aria-disabled='true'\]$/ };
    expect(container.querySelector('[role=spinbutton]')).toHaveStyleRule(
      'color',
      role('action-disabled'),
      disabled
    );
    expect(getByText(container, 'Date')).toHaveStyleRule(
      'color',
      role('action-disabled')
    );
    expect(
      container.querySelector('button[aria-label="Open calendar"], button')
    ).toBeDisabled();
  });
});
