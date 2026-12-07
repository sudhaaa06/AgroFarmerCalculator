import { describe, expect, it } from 'vitest';
import { TAMIL_NADU_DISTRICTS } from './tamilNaduPlaces';

describe('Tamil Nadu Districts & Places dataset', () => {
  it('contains all 38 official districts of Tamil Nadu', () => {
    expect(TAMIL_NADU_DISTRICTS).toHaveLength(38);
    const ids = TAMIL_NADU_DISTRICTS.map((d) => d.id);
    expect(new Set(ids).size).toBe(38);
  });

  it('has valid Tamil Nadu geographic bounds and multiple places per district', () => {
    for (const dist of TAMIL_NADU_DISTRICTS) {
      expect(dist.name.length).toBeGreaterThan(0);
      expect(dist.tamilName.length).toBeGreaterThan(0);
      expect(dist.lat).toBeGreaterThanOrEqual(8.0);
      expect(dist.lat).toBeLessThanOrEqual(13.6);
      expect(dist.lng).toBeGreaterThanOrEqual(76.2);
      expect(dist.lng).toBeLessThanOrEqual(80.4);
      expect(dist.places.length).toBeGreaterThanOrEqual(4);

      for (const place of dist.places) {
        expect(place.lat).toBeGreaterThanOrEqual(8.0);
        expect(place.lat).toBeLessThanOrEqual(13.6);
        expect(place.lng).toBeGreaterThanOrEqual(76.2);
        expect(place.lng).toBeLessThanOrEqual(80.4);
      }
    }
  });
});
