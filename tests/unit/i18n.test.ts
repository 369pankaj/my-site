import { describe, it, expect } from 'vitest';
import en from '../../src/i18n/en.json';
import bn from '../../src/i18n/bn.json';
import hi from '../../src/i18n/hi.json';
import { switchLocalePath, t } from '../../src/i18n/utils';

describe('Multilingual dictionaries & route switching', () => {
  it('keeps identical key sets across en, bn, and hi', () => {
    const enKeys = Object.keys(en).sort();
    expect(Object.keys(bn).sort()).toEqual(enKeys);
    expect(Object.keys(hi).sort()).toEqual(enKeys);
  });

  it('preserves exact primary tagline across all locales', () => {
    const exact = 'Exploring Molecular Science through Simulation, Spectroscopy & AI';
    expect(t('en', 'site.tagline')).toBe(exact);
    expect(t('bn', 'site.tagline')).toBe(exact);
    expect(t('hi', 'site.tagline')).toBe(exact);
  });

  it('switches locale while preserving subpaths', () => {
    expect(switchLocalePath('/en/research/urea/', 'bn')).toBe('/bn/research/urea/');
    expect(switchLocalePath('/bn/publications/test/', 'hi')).toBe('/hi/publications/test/');
  });
});
