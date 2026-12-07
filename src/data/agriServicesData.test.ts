import { describe, expect, it } from 'vitest';
import {
  AGRI_SERVICES,
  buildFarmWeatherAdvisories,
  calculateFpoOrderTotal,
  calculateMarketRevenue,
  calculateOrganicInputNeed,
  getStockStatus,
  INITIAL_FPO_PRODUCTS,
  ORGANIC_PRODUCTS,
} from './agriServicesData';

describe('agriServicesData helpers', () => {
  it('exposes all 14 smart farming & agri hub options including the core 7', () => {
    expect(AGRI_SERVICES).toHaveLength(14);
    const ids = AGRI_SERVICES.map((s) => s.id);
    expect(ids).toEqual([
      'fpo-products',
      'agri-news',
      'organic-products',
      'fertilizer-stock',
      'seed-stock',
      'market-price',
      'weather-advisory',
      'crop-disease',
      'farm-management',
      'water-fertilizer',
      'crop-calendar',
      'gov-schemes',
      'machinery-market',
      'pdf-reports',
    ]);
  });

  it('computes FPO member savings and totals accurately', () => {
    const first = INITIAL_FPO_PRODUCTS[0];
    const second = INITIAL_FPO_PRODUCTS[1];
    const res = calculateFpoOrderTotal(
      [
        { product: first, qty: 2 },
        { product: second, qty: 1 },
      ],
      true
    );
    expect(res.totalUnits).toBe(3);
    expect(res.subtotal).toBe(first.memberPrice * 2 + second.memberPrice);
    expect(res.memberSavings).toBe(
      (first.retailPrice - first.memberPrice) * 2 +
        (second.retailPrice - second.memberPrice)
    );
  });

  it('computes organic dosage requirement and cost by acreage', () => {
    const panchagavya = ORGANIC_PRODUCTS[0]; // 6 Litres/acre @ 130
    const calc = calculateOrganicInputNeed(panchagavya, 2.5);
    expect(calc.requiredQuantity).toBe(15);
    expect(calc.estimatedCost).toBe(15 * panchagavya.pricePerUnit);
  });

  it('computes market revenue and per-kg conversion', () => {
    const rev = calculateMarketRevenue(2365, 12);
    expect(rev.grossRevenue).toBe(28380);
    expect(rev.perKgRate).toBe(23.65);
  });

  it('maps stock thresholds correctly', () => {
    expect(getStockStatus(0)).toBe('out-of-stock');
    expect(getStockStatus(30)).toBe('limited');
    expect(getStockStatus(120)).toBe('in-stock');
  });

  it('generates spray-hold weather advisory when rain probability is high', () => {
    const advisories = buildFarmWeatherAdvisories({
      temperatureC: 29,
      humidityPct: 84,
      windKmh: 10,
      rainProbabilityPct: 75,
      precipMm: 6,
    });
    const spray = advisories.find((a) => a.id === 'spray');
    expect(spray?.level).toBe('alert');
    expect(advisories.some((a) => a.id === 'pest')).toBe(true);
  });
});
