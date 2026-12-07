import { describe, expect, it } from 'vitest';
import { matchCropDiseases } from './cropDiseaseEngine';

describe('Crop disease screening engine', () => {
  it('ranks Rice Blast highest for Paddy with brown-spots and blight pixels', () => {
    const matches = matchCropDiseases('Paddy', ['brown-spots', 'leaf-blight'], {
      greenRatio: 0.45,
      yellowRatio: 0.12,
      brownNecroticRatio: 0.18,
      whitePowderyRatio: 0.02,
    });
    expect(matches[0].profile.id).toBe('paddy-blast');
    expect(matches[0].confidencePct).toBeGreaterThan(70);
  });
});
