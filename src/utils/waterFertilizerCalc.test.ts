import { describe, expect, it } from 'vitest';
import {
  calculateFertilizerRequirement,
  calculateIrrigationRequirement,
} from './waterFertilizerCalc';

describe('Water and Fertilizer calculators', () => {
  it('calculates irrigation litres, pump hours, and monthly cost accurately', () => {
    const res = calculateIrrigationRequirement({
      areaAcres: 1,
      cropMmPerIrrigation: 40,
      irrigationsPerMonth: 4,
      method: 'drip',
      pumpFlowLpm: 350,
      powerSource: 'electric',
      pumpHp: 5,
      unitRate: 5,
      dieselLph: 1.4,
    });
    expect(res.waterNeededLitres).toBeGreaterThan(170000);
    expect(res.waterM3).toBeGreaterThan(170);
    expect(res.pumpHoursPerIrrigation).toBeGreaterThan(7);
    expect(res.monthlyPumpCost).toBeGreaterThan(0);
  });

  it('calculates Urea, DAP, and MOP quantities and total cost from NPK targets', () => {
    const res = calculateFertilizerRequirement({
      areaAcres: 2,
      nPerAcreKg: 60,
      pPerAcreKg: 20,
      kPerAcreKg: 20,
      ureaPricePer45KgBag: 266.5,
      dapPricePer50KgBag: 1350,
      mopPricePer50KgBag: 1700,
    });
    expect(res.dapKg).toBeCloseTo(87, 0);
    expect(res.mopKg).toBeCloseTo(66.7, 0);
    expect(res.ureaKg).toBeGreaterThan(200);
    expect(res.totalFertilizerCost).toBe(res.dapCost + res.ureaCost + res.mopCost);
  });
});
