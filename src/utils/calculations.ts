import {
  CropExpenseBreakdown,
  GeneralExpense,
  GeneralExpenseCategory,
  LandUnit,
  LatLngPoint,
} from '../types/calculator';
import { formatINR, formatNumber, roundTo } from './format';

// ============================================================================
// 1. TRACTOR CALCULATOR
// ============================================================================

export interface TractorInput {
  rentalRatePerHour: number;
  hoursPerDay: number;
  days: number;
  dieselConsumption: number;
  dieselMode: 'per_hour' | 'total';
  dieselPricePerLitre: number;
  driverCharge: number;
  driverMode: 'per_day' | 'total';
  additionalExpenses: number;
}

export interface TractorResult {
  totalHours: number;
  totalDieselLitres: number;
  totalRentalCost: number;
  dieselCost: number;
  driverCost: number;
  additionalCost: number;
  finalTractorExpense: number;
  costPerHour: number;
  steps: string[];
}

export function calculateTractorCost(input: TractorInput): TractorResult {
  const totalHours = roundTo(input.hoursPerDay * input.days, 2);
  const totalRentalCost = roundTo(input.rentalRatePerHour * totalHours, 2);

  const totalDieselLitres =
    input.dieselMode === 'per_hour'
      ? roundTo(input.dieselConsumption * totalHours, 2)
      : roundTo(input.dieselConsumption, 2);

  const dieselCost = roundTo(totalDieselLitres * input.dieselPricePerLitre, 2);
  const driverCost =
    input.driverMode === 'per_day'
      ? roundTo(input.driverCharge * input.days, 2)
      : roundTo(input.driverCharge, 2);
  const additionalCost = roundTo(input.additionalExpenses, 2);

  const finalTractorExpense = roundTo(
    totalRentalCost + dieselCost + driverCost + additionalCost,
    2
  );
  const costPerHour = totalHours > 0 ? roundTo(finalTractorExpense / totalHours, 2) : 0;

  const steps = [
    `Total Working Hours = ${formatNumber(input.hoursPerDay)} hrs/day × ${formatNumber(input.days)} days = ${formatNumber(totalHours)} hrs`,
    `Rental Cost = ${formatINR(input.rentalRatePerHour)}/hr × ${formatNumber(totalHours)} hrs = ${formatINR(totalRentalCost)}`,
    input.dieselMode === 'per_hour'
      ? `Diesel Needed = ${formatNumber(input.dieselConsumption)} L/hr × ${formatNumber(totalHours)} hrs = ${formatNumber(totalDieselLitres)} L`
      : `Diesel Needed = ${formatNumber(totalDieselLitres)} L (total)`,
    `Diesel Cost = ${formatNumber(totalDieselLitres)} L × ${formatINR(input.dieselPricePerLitre)}/L = ${formatINR(dieselCost)}`,
    input.driverMode === 'per_day'
      ? `Driver Cost = ${formatINR(input.driverCharge)}/day × ${formatNumber(input.days)} days = ${formatINR(driverCost)}`
      : `Driver Cost = ${formatINR(driverCost)} (total)`,
    `Final Expense = ${formatINR(totalRentalCost)} + ${formatINR(dieselCost)} + ${formatINR(driverCost)} + ${formatINR(additionalCost)} = ${formatINR(finalTractorExpense)}`,
  ];

  return {
    totalHours,
    totalDieselLitres,
    totalRentalCost,
    dieselCost,
    driverCost,
    additionalCost,
    finalTractorExpense,
    costPerHour,
    steps,
  };
}

// ============================================================================
// 2. LAND MEASUREMENT CALCULATOR
// ============================================================================

export interface LandUnitInfo {
  id: LandUnit;
  name: string;
  shortLabel: string;
  sqFtFactor: number;
  isTamilNadu?: boolean;
  note?: string;
}

export const LAND_UNITS: LandUnitInfo[] = [
  { id: 'acre', name: 'Acre', shortLabel: 'Acre', sqFtFactor: 43560 },
  { id: 'cent', name: 'Cent (சென்ட்)', shortLabel: 'Cent', sqFtFactor: 435.6, isTamilNadu: true, note: '100 Cents = 1 Acre' },
  { id: 'hectare', name: 'Hectare', shortLabel: 'Hectare', sqFtFactor: 107639.104167 },
  { id: 'sqft', name: 'Square Feet', shortLabel: 'Sq.Ft', sqFtFactor: 1 },
  { id: 'sqm', name: 'Square Meter', shortLabel: 'Sq.m', sqFtFactor: 10.7639104167 },
  { id: 'sqyd', name: 'Square Yard', shortLabel: 'Sq.Yd', sqFtFactor: 9 },
  {
    id: 'ground',
    name: 'Ground (TN)',
    shortLabel: 'Ground',
    sqFtFactor: 2400,
    isTamilNadu: true,
    note: 'Tamil Nadu standard: 1 Ground = 2,400 Sq.Ft',
  },
  {
    id: 'kuzhi',
    name: 'Kuzhi (TN)',
    shortLabel: 'Kuzhi',
    sqFtFactor: 144,
    isTamilNadu: true,
    note: 'Tamil Nadu revenue standard: 1 Kuzhi = 144 Sq.Ft (12×12 ft)',
  },
  {
    id: 'maa',
    name: 'Maa (TN)',
    shortLabel: 'Maa',
    sqFtFactor: 14400,
    isTamilNadu: true,
    note: 'Tamil Nadu standard: 1 Maa = 100 Kuzhi = 14,400 Sq.Ft (~33.06 Cents)',
  },
];

const LAND_UNIT_MAP: Record<LandUnit, LandUnitInfo> = LAND_UNITS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<LandUnit, LandUnitInfo>
);

export function toSquareFeet(value: number, unit: LandUnit): number {
  const info = LAND_UNIT_MAP[unit];
  return value * info.sqFtFactor;
}

export function fromSquareFeet(sqFt: number, unit: LandUnit): number {
  const info = LAND_UNIT_MAP[unit];
  return sqFt / info.sqFtFactor;
}

export function convertLandArea(
  value: number,
  fromUnit: LandUnit
): Record<LandUnit, number> {
  const sqFt = toSquareFeet(value, fromUnit);
  const result = {} as Record<LandUnit, number>;
  for (const unit of LAND_UNITS) {
    result[unit.id] = roundTo(sqFt / unit.sqFtFactor, 4);
  }
  return result;
}

export function sumLandMeasurements(
  parcels: Array<{ value: number; unit: LandUnit }>
): { totalSqFt: number; converted: Record<LandUnit, number> } {
  const totalSqFt = parcels.reduce(
    (sum, p) => sum + toSquareFeet(p.value, p.unit),
    0
  );
  const converted = {} as Record<LandUnit, number>;
  for (const unit of LAND_UNITS) {
    converted[unit.id] = roundTo(totalSqFt / unit.sqFtFactor, 4);
  }
  return { totalSqFt: roundTo(totalSqFt, 2), converted };
}

const EARTH_RADIUS_METERS = 6378137;

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Computes geodesic polygon area in square meters on a sphere (WGS84 radius 6,378,137m),
 * matching Google Maps Geometry spherical.computeArea.
 */
export function computeGeodesicPolygonAreaSqMeters(points: LatLngPoint[]): number {
  if (points.length < 3) return 0;
  let total = 0;
  const n = points.length;
  for (let i = 0; i < n; i++) {
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    const lon1 = toRadians(p1.lng);
    const lon2 = toRadians(p2.lng);
    const lat1 = toRadians(p1.lat);
    const lat2 = toRadians(p2.lat);
    total += (lon2 - lon1) * (Math.sin(lat1) + Math.sin(lat2));
  }
  const areaSqM = (Math.abs(total) * EARTH_RADIUS_METERS * EARTH_RADIUS_METERS) / 2;
  return roundTo(areaSqM, 2);
}

export function haversineDistanceMeters(a: LatLngPoint, b: LatLngPoint): number {
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function computePolygonPerimeterMeters(points: LatLngPoint[]): number {
  if (points.length < 2) return 0;
  let total = 0;
  for (let i = 0; i < points.length; i++) {
    const p1 = points[i];
    const p2 = points[(i + 1) % points.length];
    if (points.length === 2 && i === 1) break;
    total += haversineDistanceMeters(p1, p2);
  }
  return roundTo(total, 2);
}

// ============================================================================
// 3. JCB CALCULATOR
// ============================================================================

export interface JcbInput {
  hourlyRate: number;
  totalWorkingHours: number;
  days: number;
  dieselExpenses: number;
  operatorCharge: number;
  operatorMode: 'per_day' | 'total';
  additionalCharges: number;
}

export interface JcbResult {
  rentalCost: number;
  operatorCost: number;
  dieselCost: number;
  totalWorkingCost: number;
  additionalExpenses: number;
  finalJcbCost: number;
  averageHoursPerDay: number;
  steps: string[];
}

export function calculateJcbCost(input: JcbInput): JcbResult {
  const rentalCost = roundTo(input.hourlyRate * input.totalWorkingHours, 2);
  const operatorCost =
    input.operatorMode === 'per_day'
      ? roundTo(input.operatorCharge * input.days, 2)
      : roundTo(input.operatorCharge, 2);
  const dieselCost = roundTo(input.dieselExpenses, 2);
  const totalWorkingCost = roundTo(rentalCost + dieselCost + operatorCost, 2);
  const additionalExpenses = roundTo(input.additionalCharges, 2);
  const finalJcbCost = roundTo(totalWorkingCost + additionalExpenses, 2);
  const averageHoursPerDay =
    input.days > 0 ? roundTo(input.totalWorkingHours / input.days, 2) : 0;

  const steps = [
    `Rental Cost = ${formatINR(input.hourlyRate)}/hr × ${formatNumber(input.totalWorkingHours)} hrs = ${formatINR(rentalCost)}`,
    input.operatorMode === 'per_day'
      ? `Operator Cost = ${formatINR(input.operatorCharge)}/day × ${formatNumber(input.days)} days = ${formatINR(operatorCost)}`
      : `Operator Cost = ${formatINR(operatorCost)} (total)`,
    `Total Working Cost = Rental (${formatINR(rentalCost)}) + Diesel (${formatINR(dieselCost)}) + Operator (${formatINR(operatorCost)}) = ${formatINR(totalWorkingCost)}`,
    `Final JCB Cost = ${formatINR(totalWorkingCost)} + Additional (${formatINR(additionalExpenses)}) = ${formatINR(finalJcbCost)}`,
  ];

  return {
    rentalCost,
    operatorCost,
    dieselCost,
    totalWorkingCost,
    additionalExpenses,
    finalJcbCost,
    averageHoursPerDay,
    steps,
  };
}

// ============================================================================
// 4. TRACTOR AREA CALCULATOR
// ============================================================================

export interface TractorAreaInput {
  fieldLength: number;
  fieldWidth: number;
  fieldUnit: 'feet' | 'meters';
  tractorWorkingWidth: number;
  implementUnit: 'feet' | 'meters';
  numberOfRounds: number;
  workingSpeedKmH?: number;
}

export interface AreaDisplay {
  sqFt: number;
  cents: number;
  acres: number;
}

export interface TractorAreaResult {
  fieldArea: AreaDisplay;
  coverageArea: AreaDisplay;
  remainingArea: AreaDisplay;
  coveragePercent: number;
  overlapSqFt: number;
  totalDistanceKm: number;
  estimatedTimeHours: number | null;
  estimatedRoundsNeeded: number;
  steps: string[];
}

function toFeet(value: number, unit: 'feet' | 'meters'): number {
  return unit === 'meters' ? value * 3.280839895 : value;
}

function buildAreaDisplay(sqFt: number): AreaDisplay {
  return {
    sqFt: roundTo(sqFt, 2),
    cents: roundTo(sqFt / 435.6, 2),
    acres: roundTo(sqFt / 43560, 4),
  };
}

export function calculateTractorArea(input: TractorAreaInput): TractorAreaResult {
  const lengthFt = toFeet(input.fieldLength, input.fieldUnit);
  const widthFt = toFeet(input.fieldWidth, input.fieldUnit);
  const implWidthFt = toFeet(input.tractorWorkingWidth, input.implementUnit);

  const fieldSqFt = lengthFt * widthFt;
  const rawCoverageSqFt = lengthFt * implWidthFt * input.numberOfRounds;
  const remainingSqFt = Math.max(0, fieldSqFt - rawCoverageSqFt);
  const overlapSqFt = Math.max(0, rawCoverageSqFt - fieldSqFt);
  const coveragePercent =
    fieldSqFt > 0 ? roundTo(Math.min(100, (rawCoverageSqFt / fieldSqFt) * 100), 1) : 0;

  const estimatedRoundsNeeded =
    implWidthFt > 0 ? roundTo(widthFt / implWidthFt, 1) : 0;

  const totalDistanceMeters = lengthFt * input.numberOfRounds * 0.3048;
  const totalDistanceKm = roundTo(totalDistanceMeters / 1000, 3);

  const estimatedTimeHours =
    input.workingSpeedKmH && input.workingSpeedKmH > 0
      ? roundTo(totalDistanceKm / input.workingSpeedKmH, 3)
      : null;

  const fieldArea = buildAreaDisplay(fieldSqFt);
  const coverageArea = buildAreaDisplay(rawCoverageSqFt);
  const remainingArea = buildAreaDisplay(remainingSqFt);

  const steps = [
    `Field Area = ${formatNumber(lengthFt)} ft × ${formatNumber(widthFt)} ft = ${formatNumber(fieldArea.sqFt)} sq.ft (${formatNumber(fieldArea.acres, 3)} Acres / ${formatNumber(fieldArea.cents)} Cents)`,
    `Area per Round = ${formatNumber(lengthFt)} ft × ${formatNumber(implWidthFt)} ft = ${formatNumber(roundTo(lengthFt * implWidthFt, 2))} sq.ft`,
    `Coverage Area (${formatNumber(input.numberOfRounds)} rounds) = ${formatNumber(coverageArea.sqFt)} sq.ft (${formatNumber(coverageArea.cents)} Cents)`,
    `Remaining Area = ${formatNumber(remainingArea.sqFt)} sq.ft (${formatNumber(remainingArea.cents)} Cents)`,
  ];

  if (estimatedTimeHours !== null && input.workingSpeedKmH) {
    steps.push(
      `Distance = ${formatNumber(totalDistanceKm, 3)} km at ${formatNumber(input.workingSpeedKmH)} km/h = ${formatNumber(estimatedTimeHours, 2)} hrs`
    );
  }

  return {
    fieldArea,
    coverageArea,
    remainingArea,
    coveragePercent,
    overlapSqFt: roundTo(overlapSqFt, 2),
    totalDistanceKm,
    estimatedTimeHours,
    estimatedRoundsNeeded,
    steps,
  };
}

// ============================================================================
// 5. GENERAL EXPENSES CALCULATOR
// ============================================================================

export const GENERAL_EXPENSE_CATEGORIES: GeneralExpenseCategory[] = [
  'Labour',
  'Transport',
  'Equipment',
  'Electricity',
  'Water',
  'Maintenance',
  'Other',
];

export interface GeneralExpensesSummary {
  totalAllTime: number;
  monthlyTotal: number;
  yearlyTotal: number;
  byCategory: Array<{ category: GeneralExpenseCategory; amount: number; count: number }>;
  monthlySeries: Array<{ month: string; amount: number }>;
}

export function summarizeGeneralExpenses(
  expenses: GeneralExpense[],
  selectedYear: number,
  selectedMonth: number // 1-12
): GeneralExpensesSummary {
  let totalAllTime = 0;
  let monthlyTotal = 0;
  let yearlyTotal = 0;

  const catTotals = new Map<GeneralExpenseCategory, { amount: number; count: number }>();
  for (const cat of GENERAL_EXPENSE_CATEGORIES) {
    catTotals.set(cat, { amount: 0, count: 0 });
  }

  const monthBuckets = Array.from({ length: 12 }, (_, idx) => ({
    month: new Date(selectedYear, idx, 1).toLocaleString('en-IN', { month: 'short' }),
    amount: 0,
  }));

  for (const exp of expenses) {
    totalAllTime += exp.amount;
    const [yStr, mStr] = exp.date.split('-');
    const y = Number(yStr);
    const m = Number(mStr);

    if (y === selectedYear) {
      yearlyTotal += exp.amount;
      if (m >= 1 && m <= 12) {
        monthBuckets[m - 1].amount = roundTo(monthBuckets[m - 1].amount + exp.amount, 2);
      }
      if (m === selectedMonth) {
        monthlyTotal += exp.amount;
      }
    }

    const existing = catTotals.get(exp.category) ?? { amount: 0, count: 0 };
    catTotals.set(exp.category, {
      amount: roundTo(existing.amount + exp.amount, 2),
      count: existing.count + 1,
    });
  }

  const byCategory = Array.from(catTotals.entries())
    .map(([category, data]) => ({
      category,
      amount: roundTo(data.amount, 2),
      count: data.count,
    }))
    .sort((a, b) => b.amount - a.amount);

  return {
    totalAllTime: roundTo(totalAllTime, 2),
    monthlyTotal: roundTo(monthlyTotal, 2),
    yearlyTotal: roundTo(yearlyTotal, 2),
    byCategory,
    monthlySeries: monthBuckets,
  };
}

// ============================================================================
// 6. CROP CALCULATOR
// ============================================================================

export interface CropPreset {
  name: string;
  defaultUnit: string;
  sampleYieldPerAcre: number;
  samplePricePerUnit: number;
  sampleSeedsPerAcreKg: number;
}

export const CROP_PRESETS: CropPreset[] = [
  { name: 'Paddy', defaultUnit: 'Quintal', sampleYieldPerAcre: 24, samplePricePerUnit: 2300, sampleSeedsPerAcreKg: 25 },
  { name: 'Sugarcane', defaultUnit: 'Ton', sampleYieldPerAcre: 42, samplePricePerUnit: 3150, sampleSeedsPerAcreKg: 3000 },
  { name: 'Coconut', defaultUnit: 'Nuts', sampleYieldPerAcre: 6500, samplePricePerUnit: 16, sampleSeedsPerAcreKg: 70 },
  { name: 'Banana', defaultUnit: 'Bunches', sampleYieldPerAcre: 950, samplePricePerUnit: 220, sampleSeedsPerAcreKg: 1000 },
  { name: 'Maize', defaultUnit: 'Quintal', sampleYieldPerAcre: 26, samplePricePerUnit: 2150, sampleSeedsPerAcreKg: 8 },
  { name: 'Groundnut', defaultUnit: 'Quintal', sampleYieldPerAcre: 12, samplePricePerUnit: 6400, sampleSeedsPerAcreKg: 45 },
  { name: 'Cotton', defaultUnit: 'Quintal', sampleYieldPerAcre: 10, samplePricePerUnit: 7100, sampleSeedsPerAcreKg: 2 },
  { name: 'Vegetables', defaultUnit: 'Kg', sampleYieldPerAcre: 8500, samplePricePerUnit: 22, sampleSeedsPerAcreKg: 1.5 },
];

export interface CropInput {
  cropName: string;
  landAreaAcres: number;
  seedsQuantity: number;
  seedsUnit: string;
  expectedYieldPerAcre: number;
  yieldUnit: string;
  marketPricePerUnit: number;
}

export interface CropResult {
  totalEstimatedProduction: number;
  productionPerAcre: number;
  expectedSellingAmount: number;
  estimatedGrossIncome: number;
  incomePerAcre: number;
  seedsPerAcre: number;
  steps: string[];
}

export function calculateCropProduction(input: CropInput): CropResult {
  const productionPerAcre = roundTo(input.expectedYieldPerAcre, 2);
  const totalEstimatedProduction = roundTo(
    input.landAreaAcres * input.expectedYieldPerAcre,
    2
  );
  const expectedSellingAmount = roundTo(
    totalEstimatedProduction * input.marketPricePerUnit,
    2
  );
  const estimatedGrossIncome = expectedSellingAmount;
  const incomePerAcre =
    input.landAreaAcres > 0
      ? roundTo(estimatedGrossIncome / input.landAreaAcres, 2)
      : 0;
  const seedsPerAcre =
    input.landAreaAcres > 0
      ? roundTo(input.seedsQuantity / input.landAreaAcres, 2)
      : 0;

  const unit = input.yieldUnit.trim() || 'units';

  const steps = [
    `Total Production = ${formatNumber(input.landAreaAcres)} Acres × ${formatNumber(productionPerAcre)} ${unit}/acre = ${formatNumber(totalEstimatedProduction)} ${unit}`,
    `Expected Gross Income = ${formatNumber(totalEstimatedProduction)} ${unit} × ${formatINR(input.marketPricePerUnit)}/${unit} = ${formatINR(estimatedGrossIncome)}`,
    `Income per Acre = ${formatINR(estimatedGrossIncome)} ÷ ${formatNumber(input.landAreaAcres)} Acres = ${formatINR(incomePerAcre)}/acre`,
  ];

  return {
    totalEstimatedProduction,
    productionPerAcre,
    expectedSellingAmount,
    estimatedGrossIncome,
    incomePerAcre,
    seedsPerAcre,
    steps,
  };
}

// ============================================================================
// 7. CROP EXPENSES CALCULATOR
// ============================================================================

export interface CropExpensesInput {
  landAreaAcres: number;
  expenses: CropExpenseBreakdown;
  expectedCropIncome: number;
}

export interface CropExpensesResult {
  totalCultivationExpenses: number;
  costPerAcre: number;
  expectedCropIncome: number;
  estimatedProfitOrLoss: number;
  isProfit: boolean;
  roiPercent: number;
  categoryBreakdown: Array<{ key: keyof CropExpenseBreakdown; label: string; amount: number; sharePercent: number }>;
  steps: string[];
}

export const CROP_EXPENSE_FIELDS: Array<{
  key: keyof CropExpenseBreakdown;
  label: string;
}> = [
  { key: 'landPreparation', label: 'Land Preparation' },
  { key: 'seeds', label: 'Seeds' },
  { key: 'fertilizers', label: 'Fertilizers' },
  { key: 'pesticides', label: 'Pesticides' },
  { key: 'irrigation', label: 'Irrigation' },
  { key: 'labour', label: 'Labour' },
  { key: 'harvesting', label: 'Harvesting' },
  { key: 'transportation', label: 'Transportation' },
  { key: 'other', label: 'Other Expenses' },
];

export function calculateCropExpenses(
  input: CropExpensesInput
): CropExpensesResult {
  const totalCultivationExpenses = roundTo(
    CROP_EXPENSE_FIELDS.reduce((sum, f) => sum + (input.expenses[f.key] || 0), 0),
    2
  );
  const costPerAcre =
    input.landAreaAcres > 0
      ? roundTo(totalCultivationExpenses / input.landAreaAcres, 2)
      : 0;
  const expectedCropIncome = roundTo(input.expectedCropIncome, 2);
  const estimatedProfitOrLoss = roundTo(
    expectedCropIncome - totalCultivationExpenses,
    2
  );
  const isProfit = estimatedProfitOrLoss >= 0;
  const roiPercent =
    totalCultivationExpenses > 0
      ? roundTo((estimatedProfitOrLoss / totalCultivationExpenses) * 100, 1)
      : 0;

  const categoryBreakdown = CROP_EXPENSE_FIELDS.map((field) => {
    const amount = roundTo(input.expenses[field.key] || 0, 2);
    const sharePercent =
      totalCultivationExpenses > 0
        ? roundTo((amount / totalCultivationExpenses) * 100, 1)
        : 0;
    return {
      key: field.key,
      label: field.label,
      amount,
      sharePercent,
    };
  });

  const steps = [
    `Total Cultivation Expenses = Sum of all 9 categories = ${formatINR(totalCultivationExpenses)}`,
    `Cost per Acre = ${formatINR(totalCultivationExpenses)} ÷ ${formatNumber(input.landAreaAcres)} Acres = ${formatINR(costPerAcre)}/acre`,
    `Estimated ${isProfit ? 'Profit' : 'Loss'} = Income (${formatINR(expectedCropIncome)}) − Expenses (${formatINR(totalCultivationExpenses)}) = ${formatINR(estimatedProfitOrLoss)}`,
  ];

  return {
    totalCultivationExpenses,
    costPerAcre,
    expectedCropIncome,
    estimatedProfitOrLoss,
    isProfit,
    roiPercent,
    categoryBreakdown,
    steps,
  };
}

// ============================================================================
// 8. INTEREST CALCULATOR
// ============================================================================

export type CompoundingFrequency =
  | 'yearly'
  | 'half_yearly'
  | 'quarterly'
  | 'monthly';

export interface InterestInput {
  principal: number;
  annualRatePercent: number;
  timePeriod: number;
  timeUnit: 'months' | 'years';
  interestType: 'simple' | 'compound';
  compoundingFrequency?: CompoundingFrequency;
}

export interface InterestResult {
  principal: number;
  interestAmount: number;
  totalPayableAmount: number;
  timeInYears: number;
  steps: string[];
}

const COMPOUNDING_N: Record<CompoundingFrequency, number> = {
  yearly: 1,
  half_yearly: 2,
  quarterly: 4,
  monthly: 12,
};

export function calculateInterest(input: InterestInput): InterestResult {
  const timeInYears =
    input.timeUnit === 'months' ? input.timePeriod / 12 : input.timePeriod;
  const principal = roundTo(input.principal, 2);

  if (input.interestType === 'simple') {
    const interestAmount = roundTo(
      (input.principal * input.annualRatePercent * timeInYears) / 100,
      2
    );
    const totalPayableAmount = roundTo(principal + interestAmount, 2);
    const steps = [
      `Time in Years (T) = ${input.timeUnit === 'months' ? `${formatNumber(input.timePeriod)} ÷ 12 = ${formatNumber(timeInYears, 4)}` : formatNumber(timeInYears, 2)} years`,
      `Simple Interest = (P × R × T) ÷ 100 = (${formatINR(principal)} × ${formatNumber(input.annualRatePercent)}% × ${formatNumber(timeInYears, 4)}) ÷ 100 = ${formatINR(interestAmount)}`,
      `Total Payable = ${formatINR(principal)} + ${formatINR(interestAmount)} = ${formatINR(totalPayableAmount)}`,
    ];
    return {
      principal,
      interestAmount,
      totalPayableAmount,
      timeInYears: roundTo(timeInYears, 4),
      steps,
    };
  }

  const freq = input.compoundingFrequency ?? 'yearly';
  const n = COMPOUNDING_N[freq];
  const r = input.annualRatePercent / 100;
  const totalPayableAmount = roundTo(
    input.principal * Math.pow(1 + r / n, n * timeInYears),
    2
  );
  const interestAmount = roundTo(totalPayableAmount - principal, 2);

  const steps = [
    `Time in Years (T) = ${input.timeUnit === 'months' ? `${formatNumber(input.timePeriod)} ÷ 12 = ${formatNumber(timeInYears, 4)}` : formatNumber(timeInYears, 2)} years`,
    `Compounding = ${freq.replace('_', ' ')} (n = ${n} times/year)`,
    `Total Amount = P × (1 + r/n)^(n×T) = ${formatINR(totalPayableAmount)}`,
    `Compound Interest = ${formatINR(totalPayableAmount)} − ${formatINR(principal)} = ${formatINR(interestAmount)}`,
  ];

  return {
    principal,
    interestAmount,
    totalPayableAmount,
    timeInYears: roundTo(timeInYears, 4),
    steps,
  };
}

// ============================================================================
// 9. EMI CALCULATOR
// ============================================================================

export interface EmiInput {
  loanAmount: number;
  annualInterestRate: number;
  tenure: number;
  tenureUnit: 'months' | 'years';
}

export interface EmiYearlyRow {
  year: number;
  label: string;
  principalPaid: number;
  interestPaid: number;
  remainingBalance: number;
}

export interface EmiResult {
  monthlyEmi: number;
  totalInterest: number;
  totalRepaymentAmount: number;
  totalMonths: number;
  yearlySchedule: EmiYearlyRow[];
  steps: string[];
}

export function calculateEmi(input: EmiInput): EmiResult {
  const totalMonths = Math.max(
    1,
    input.tenureUnit === 'years'
      ? Math.round(input.tenure * 12)
      : Math.round(input.tenure)
  );
  const monthlyRate = input.annualInterestRate / 12 / 100;

  let rawEmi = 0;
  if (monthlyRate === 0) {
    rawEmi = input.loanAmount / totalMonths;
  } else {
    const factor = Math.pow(1 + monthlyRate, totalMonths);
    rawEmi = (input.loanAmount * monthlyRate * factor) / (factor - 1);
  }

  const monthlyEmi = roundTo(rawEmi, 2);
  const totalRepaymentAmount = roundTo(rawEmi * totalMonths, 2);
  const totalInterest = roundTo(totalRepaymentAmount - input.loanAmount, 2);

  // Build yearly amortization schedule
  const yearlySchedule: EmiYearlyRow[] = [];
  let balance = input.loanAmount;
  let yearPrincipal = 0;
  let yearInterest = 0;

  for (let m = 1; m <= totalMonths; m++) {
    const interestForMonth = balance * monthlyRate;
    const principalForMonth = Math.min(balance, rawEmi - interestForMonth);
    balance = Math.max(0, balance - principalForMonth);
    yearPrincipal += principalForMonth;
    yearInterest += interestForMonth;

    if (m % 12 === 0 || m === totalMonths) {
      const yearNum = Math.ceil(m / 12);
      yearlySchedule.push({
        year: yearNum,
        label: `Yr ${yearNum}`,
        principalPaid: roundTo(yearPrincipal, 0),
        interestPaid: roundTo(yearInterest, 0),
        remainingBalance: roundTo(balance, 0),
      });
      yearPrincipal = 0;
      yearInterest = 0;
    }
  }

  const steps = [
    `Loan Tenure = ${totalMonths} months`,
    `Monthly Interest Rate = ${formatNumber(input.annualInterestRate, 2)}% ÷ 12 = ${formatNumber(monthlyRate * 100, 4)}%`,
    `Monthly EMI = ${formatINR(monthlyEmi)}`,
    `Total Repayment = ${formatINR(monthlyEmi)} × ${totalMonths} months = ${formatINR(totalRepaymentAmount)}`,
    `Total Interest = ${formatINR(totalRepaymentAmount)} − ${formatINR(input.loanAmount)} = ${formatINR(totalInterest)}`,
  ];

  return {
    monthlyEmi,
    totalInterest,
    totalRepaymentAmount,
    totalMonths,
    yearlySchedule,
    steps,
  };
}

// ============================================================================
// 10. SIP CALCULATOR
// ============================================================================

export interface SipInput {
  monthlyInvestment: number;
  expectedAnnualReturnRate: number;
  durationYears: number;
}

export interface SipYearlyRow {
  year: number;
  label: string;
  invested: number;
  estimatedReturns: number;
  totalValue: number;
}

export interface SipResult {
  totalInvestedAmount: number;
  estimatedReturns: number;
  estimatedMaturityValue: number;
  totalMonths: number;
  yearlySchedule: SipYearlyRow[];
  steps: string[];
}

export function calculateSip(input: SipInput): SipResult {
  const totalMonths = Math.max(1, Math.round(input.durationYears * 12));
  const monthlyRate = input.expectedAnnualReturnRate / 12 / 100;

  const computeValueForMonths = (months: number): number => {
    if (monthlyRate === 0) return input.monthlyInvestment * months;
    return (
      input.monthlyInvestment *
      ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate) *
      (1 + monthlyRate)
    );
  };

  const estimatedMaturityValue = roundTo(computeValueForMonths(totalMonths), 2);
  const totalInvestedAmount = roundTo(input.monthlyInvestment * totalMonths, 2);
  const estimatedReturns = roundTo(
    estimatedMaturityValue - totalInvestedAmount,
    2
  );

  const yearlySchedule: SipYearlyRow[] = [];
  const totalYears = Math.ceil(totalMonths / 12);
  for (let yr = 1; yr <= totalYears; yr++) {
    const monthsElapsed = Math.min(yr * 12, totalMonths);
    const invested = roundTo(input.monthlyInvestment * monthsElapsed, 0);
    const val = roundTo(computeValueForMonths(monthsElapsed), 0);
    yearlySchedule.push({
      year: yr,
      label: `Yr ${yr}`,
      invested,
      estimatedReturns: Math.max(0, roundTo(val - invested, 0)),
      totalValue: val,
    });
  }

  const steps = [
    `Total Months = ${formatNumber(input.durationYears)} years × 12 = ${totalMonths} months`,
    `Total Invested = ${formatINR(input.monthlyInvestment)}/mo × ${totalMonths} months = ${formatINR(totalInvestedAmount)}`,
    `Expected Maturity Value (at ${formatNumber(input.expectedAnnualReturnRate)}% p.a.) = ${formatINR(estimatedMaturityValue)}`,
    `Estimated Wealth Gain = ${formatINR(estimatedMaturityValue)} − ${formatINR(totalInvestedAmount)} = ${formatINR(estimatedReturns)}`,
  ];

  return {
    totalInvestedAmount,
    estimatedReturns,
    estimatedMaturityValue,
    totalMonths,
    yearlySchedule,
    steps,
  };
}
