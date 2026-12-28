import { fireEvent, render } from '@testing-library/react';
import React from 'react';
import Cascader from '../src';
import { clickOption } from './util';

const options = [
  {
    label: 'Parent',
    value: 'parent',
    children: [
      { label: 'First', value: 'first' },
      { label: 'Second', value: 'second' },
    ],
  },
];

describe('Cascader checked state', () => {
  it.each([false, true])('exposes partially checked parents (panel: %s)', panel => {
    const { container, getByRole } = render(
      panel ? (
        <Cascader.Panel checkable options={options} />
      ) : (
        <Cascader checkable open options={options} />
      ),
    );
    const parent = () => getByRole('menuitemcheckbox', { name: /Parent/ });
    const first = () => getByRole('menuitemcheckbox', { name: 'First' });
    const second = () => getByRole('menuitemcheckbox', { name: 'Second' });

    expect(parent().getAttribute('aria-checked')).toBe('false');
    clickOption(container, 0, 0);
    expect(first().getAttribute('aria-checked')).toBe('false');
    expect(second().getAttribute('aria-checked')).toBe('false');

    fireEvent.click(first());
    expect(parent().querySelector('.rc-cascader-checkbox-indeterminate')).toBeTruthy();
    expect(parent().getAttribute('aria-checked')).toBe('mixed');
    expect(first().getAttribute('aria-checked')).toBe('true');
    expect(second().getAttribute('aria-checked')).toBe('false');

    fireEvent.click(second());
    expect(parent().getAttribute('aria-checked')).toBe('true');
    expect(parent().querySelector('.rc-cascader-checkbox-indeterminate')).toBeFalsy();

    fireEvent.click(first());
    expect(parent().getAttribute('aria-checked')).toBe('mixed');
    fireEvent.click(second());
    expect(parent().getAttribute('aria-checked')).toBe('false');
    expect(parent().querySelector('.rc-cascader-checkbox-indeterminate')).toBeFalsy();
  });

  it.each([false, true])('does not expose mixed state with checkStrictly (panel: %s)', panel => {
    const { container, getByRole } = render(
      panel ? (
        <Cascader.Panel checkable checkStrictly options={options} />
      ) : (
        <Cascader checkable checkStrictly open options={options} />
      ),
    );
    clickOption(container, 0, 0);
    fireEvent.click(getByRole('menuitemcheckbox', { name: 'First' }));
    expect(getByRole('menuitemcheckbox', { name: /Parent/ }).getAttribute('aria-checked')).toBe(
      'false',
    );
    expect(getByRole('menuitemcheckbox', { name: 'First' }).getAttribute('aria-checked')).toBe(
      'true',
    );
    expect(container.querySelector('[aria-checked="mixed"]')).toBeFalsy();
  });
});
