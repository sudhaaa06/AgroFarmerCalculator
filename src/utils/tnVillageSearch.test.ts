import { describe, expect, it } from 'vitest';
import {
  isTamilNaduPincode,
  matchDistrictId,
  normalizePanchayatQuery,
  searchLocalTamilNaduPlaces,
} from './tnVillageSearch';

describe('Tamil Nadu Village Panchayat search helpers', () => {
  it('strips Village Panchayat / Gram Panchayat / Tamil suffixes cleanly', () => {
    expect(normalizePanchayatQuery('Thiruppanandal Village Panchayat')).toBe(
      'Thiruppanandal'
    );
    expect(normalizePanchayatQuery('Kattur Gram Panchayat')).toBe('Kattur');
    expect(normalizePanchayatQuery('Orathanadu Panchayat Union')).toBe(
      'Orathanadu'
    );
  });

  it('detects Tamil Nadu 6-digit PIN codes', () => {
    expect(isTamilNaduPincode('613001')).toBe(true);
    expect(isTamilNaduPincode('642001')).toBe(true);
    expect(isTamilNaduPincode('500001')).toBe(false);
    expect(isTamilNaduPincode('6130')).toBe(false);
  });

  it('matches local Panchayat Unions & spelling variants across TN districts', () => {
    const res1 = searchLocalTamilNaduPlaces('Tiruvaiyaru Panchayat');
    expect(res1.some((r) => r.name === 'Thiruvaiyaru')).toBe(true);

    const res2 = searchLocalTamilNaduPlaces('Pollachi');
    expect(res2.some((r) => r.districtId === 'coimbatore')).toBe(true);

    expect(matchDistrictId('Orathanadu, Thanjavur District, Tamil Nadu')).toBe(
      'thanjavur'
    );
  });
});
