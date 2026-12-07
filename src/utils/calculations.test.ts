import { describe, expect, it } from 'vitest';
import {
  calculateCropExpenses,
  calculateCropProduction,
  calculateEmi,
  calculateInterest,
  calculateJcbCost,
  calculateSip,
  calculateTractorArea,
  calculateTractorCost,
  computeGeodesicPolygonAreaSqMeters,
  computePolygonPerimeterMeters,
  convertLandArea,
  sumLandMeasurements,
  summarizeGeneralExpenses,
} from './calculations';
import { GeneralExpense } from '../types/calculator';

describe('Farmer Calculator core math', () => {
  it('1. Tractor Calculator calculates rental, diesel, driver and final cost', () => {
    const res = calculateTractorCost({
      rentalRatePerHour: 750,
      hoursPerDay: 6.5,
      days: 2,
      dieselConsumption: 4.2,
      dieselMode: 'per_hour',
      dieselPricePerLitre: 94.5,
      driverCharge: 500,
      driverMode: 'per_day',
      additionalExpenses: 350,
    });
    expect(res.totalHours).toBe(13);
    expect(res.totalRentalCost).toBe(9750);
    expect(res.totalDieselLitres).toBe(54.6);
    expect(res.dieselCost).toBe(5159.7);
    expect(res.driverCost).toBe(1000);
    expect(res.additionalCost).toBe(350);
    expect(res.finalTractorExpense).toBe(16259.7);
  });

  it('2. Land Measurement Calculator converts Acres, Cents, Hectares, SqFt and Tamil Nadu units', () => {
    const conv = convertLandArea(1, 'acre');
    expect(conv.cent).toBe(100);
    expect(conv.sqft).toBe(43560);
    expect(conv.sqyd).toBe(4840);
    expect(conv.kuzhi).toBe(302.5);
    expect(conv.ground).toBe(18.15);
    expect(conv.hectare).toBeCloseTo(0.4047, 4);

    const sum = sumLandMeasurements([
      { value: 1, unit: 'acre' },
      { value: 50, unit: 'cent' },
    ]);
    expect(sum.converted.acre).toBe(1.5);
    expect(sum.converted.cent).toBe(150);
  });

  it('3. JCB Calculator calculates working cost and final cost', () => {
    const res = calculateJcbCost({
      hourlyRate: 1200,
      totalWorkingHours: 10.5,
      days: 2,
      dieselExpenses: 2400,
      operatorCharge: 600,
      operatorMode: 'per_day',
      additionalCharges: 450,
    });
    expect(res.rentalCost).toBe(12600);
    expect(res.operatorCost).toBe(1200);
    expect(res.totalWorkingCost).toBe(16200);
    expect(res.finalJcbCost).toBe(16650);
    expect(res.averageHoursPerDay).toBe(5.25);
  });

  it('4. Tractor Area Calculator computes field, coverage, remaining area and working time', () => {
    const res = calculateTractorArea({
      fieldLength: 330,
      fieldWidth: 132,
      fieldUnit: 'feet',
      tractorWorkingWidth: 6,
      implementUnit: 'feet',
      numberOfRounds: 15,
      workingSpeedKmH: 5,
    });
    // 330 * 132 = 43560 sq ft = 1 Acre = 100 Cents
    expect(res.fieldArea.sqFt).toBe(43560);
    expect(res.fieldArea.acres).toBe(1);
    expect(res.fieldArea.cents).toBe(100);
    // 330 * 6 * 15 = 29700 sq ft
    expect(res.coverageArea.sqFt).toBe(29700);
    expect(res.remainingArea.sqFt).toBe(13860);
    expect(res.coveragePercent).toBeCloseTo(68.2, 1);
    expect(res.estimatedTimeHours).not.toBeNull();
  });

  it('5. General Expenses Calculator summarizes monthly, yearly and category totals', () => {
    const items: GeneralExpense[] = [
      {
        id: '1',
        category: 'Labour',
        amount: 1500,
        date: '2026-06-10',
        description: 'Weeding labour',
        createdAt: '',
        updatedAt: '',
      },
      {
        id: '2',
        category: 'Electricity',
        amount: 850.5,
        date: '2026-06-15',
        description: 'Pump set bill',
        createdAt: '',
        updatedAt: '',
      },
      {
        id: '3',
        category: 'Transport',
        amount: 1200,
        date: '2026-05-02',
        description: 'Fertilizer transport',
        createdAt: '',
        updatedAt: '',
      },
    ];
    const summary = summarizeGeneralExpenses(items, 2026, 6);
    expect(summary.monthlyTotal).toBe(2350.5);
    expect(summary.yearlyTotal).toBe(3550.5);
    expect(summary.totalAllTime).toBe(3550.5);
  });

  it('6. Crop Calculator estimates total production and gross income', () => {
    const res = calculateCropProduction({
      cropName: 'Paddy',
      landAreaAcres: 3.5,
      seedsQuantity: 87.5,
      seedsUnit: 'kg',
      expectedYieldPerAcre: 24,
      yieldUnit: 'Quintal',
      marketPricePerUnit: 2300,
    });
    expect(res.totalEstimatedProduction).toBe(84);
    expect(res.productionPerAcre).toBe(24);
    expect(res.expectedSellingAmount).toBe(193200);
    expect(res.estimatedGrossIncome).toBe(193200);
  });

  it('7. Crop Expenses Calculator computes total cost, cost per acre and profit/loss', () => {
    const res = calculateCropExpenses({
      landAreaAcres: 2,
      expenses: {
        landPreparation: 5000,
        seeds: 3000,
        fertilizers: 6500,
        pesticides: 2500,
        irrigation: 2000,
        labour: 9000,
        harvesting: 6000,
        transportation: 2000,
        other: 1000,
      },
      expectedCropIncome: 95000,
    });
    expect(res.totalCultivationExpenses).toBe(37000);
    expect(res.costPerAcre).toBe(18500);
    expect(res.estimatedProfitOrLoss).toBe(58000);
    expect(res.isProfit).toBe(true);
  });

  it('8. Interest Calculator handles both Simple and Compound interest accurately', () => {
    const si = calculateInterest({
      principal: 50000,
      annualRatePercent: 9,
      timePeriod: 18,
      timeUnit: 'months',
      interestType: 'simple',
    });
    expect(si.interestAmount).toBe(6750);
    expect(si.totalPayableAmount).toBe(56750);

    const ci = calculateInterest({
      principal: 50000,
      annualRatePercent: 10,
      timePeriod: 2,
      timeUnit: 'years',
      interestType: 'compound',
      compoundingFrequency: 'yearly',
    });
    expect(ci.totalPayableAmount).toBe(60500);
    expect(ci.interestAmount).toBe(10500);
  });

  it('9. EMI Calculator calculates monthly EMI, total interest, and amortization schedule', () => {
    const res = calculateEmi({
      loanAmount: 300000,
      annualInterestRate: 9,
      tenure: 3,
      tenureUnit: 'years',
    });
    expect(res.totalMonths).toBe(36);
    expect(res.monthlyEmi).toBeCloseTo(9539.92, 1);
    expect(res.yearlySchedule.length).toBe(3);
    expect(res.yearlySchedule[2].remainingBalance).toBe(0);
  });

  it('10. SIP Calculator calculates invested amount, returns and maturity value', () => {
    const res = calculateSip({
      monthlyInvestment: 2000,
      expectedAnnualReturnRate: 12,
      durationYears: 10,
    });
    expect(res.totalInvestedAmount).toBe(240000);
    expect(res.estimatedMaturityValue).toBeGreaterThan(460000);
    expect(res.estimatedReturns).toBe(
      Number((res.estimatedMaturityValue - 240000).toFixed(2))
    );
    expect(res.yearlySchedule.length).toBe(10);
  });

  it('11. Geodesic Satellite Polygon computes area and perimeter accurately', () => {
    const fieldPolygon = [
      { lat: 10.7882, lng: 79.1372 },
      { lat: 10.7882, lng: 79.1382 },
      { lat: 10.7876, lng: 79.1382 },
      { lat: 10.7876, lng: 79.1372 },
    ];
    const areaSqM = computeGeodesicPolygonAreaSqMeters(fieldPolygon);
    const perimeterM = computePolygonPerimeterMeters(fieldPolygon);
    // ~109.4m x 66.8m ≈ 7,300 sq.m (~1.80 Acres)
    expect(areaSqM).toBeGreaterThan(7000);
    expect(areaSqM).toBeLessThan(7600);
    expect(perimeterM).toBeGreaterThan(340);
    expect(perimeterM).toBeLessThan(370);
    expect(computeGeodesicPolygonAreaSqMeters(fieldPolygon.slice(0, 2))).toBe(0);
  });
});
