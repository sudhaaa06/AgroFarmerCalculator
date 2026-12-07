import { describe, expect, it } from 'vitest';
import { CALCULATORS } from '../data/calculators';
import { LANGUAGES, TRANSLATIONS } from './translations';

describe('10-language i18n configuration', () => {
  it('provides exactly 10 supported languages', () => {
    expect(LANGUAGES).toHaveLength(10);
    const codes = LANGUAGES.map((l) => l.code);
    expect(new Set(codes).size).toBe(10);
  });

  it('has complete calculator names and navigation labels for every language', () => {
    for (const lang of LANGUAGES) {
      const dict = TRANSLATIONS[lang.code];
      expect(dict).toBeDefined();
      expect(dict.appName.length).toBeGreaterThan(0);
      expect(dict.navHome.length).toBeGreaterThan(0);
      expect(dict.chooseLanguage.length).toBeGreaterThan(0);

      for (const calc of CALCULATORS) {
        expect(dict.calcNames[calc.id]).toBeTruthy();
        expect(dict.calcShortNames[calc.id]).toBeTruthy();
        expect(dict.calcDescriptions[calc.id]).toBeTruthy();
      }
    }
  });
});
