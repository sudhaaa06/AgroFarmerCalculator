export type IrrigationMethod = 'flood' | 'furrow' | 'sprinkler' | 'drip';

export interface IrrigationInput {
  areaAcres: number;
  cropMmPerIrrigation: number;
  irrigationsPerMonth: number;
  method: IrrigationMethod;
  pumpFlowLpm: number;
  powerSource: 'electric' | 'diesel';
  pumpHp: number;
  unitRate: number; // ₹/kWh for electric or ₹/L for diesel
  dieselLph: number;
}

export interface IrrigationResult {
  waterNeededLitres: number;
  waterM3: number;
  monthlyWaterLitres: number;
  pumpHoursPerIrrigation: number;
  monthlyPumpHours: number;
  costPerIrrigation: number;
  monthlyPumpCost: number;
}

const METHOD_EFFICIENCY: Record<IrrigationMethod, number> = {
  flood: 0.55,
  furrow: 0.68,
  sprinkler: 0.8,
  drip: 0.92,
};

export function calculateIrrigationRequirement(
  input: IrrigationInput
): IrrigationResult {
  const areaSqm = Math.max(0, input.areaAcres) * 4046.8564;
  // 1 mm rainfall/water over 1 sqm = 1 Litre
  const netLitres = areaSqm * Math.max(0, input.cropMmPerIrrigation);
  const efficiency = METHOD_EFFICIENCY[input.method] ?? 0.7;
  const grossLitres = netLitres / efficiency;
  const monthlyWaterLitres = grossLitres * Math.max(0, input.irrigationsPerMonth);

  const flowLph = Math.max(100, input.pumpFlowLpm * 60);
  const pumpHoursPerIrrigation = grossLitres / flowLph;
  const monthlyPumpHours = pumpHoursPerIrrigation * Math.max(0, input.irrigationsPerMonth);

  // 1 HP ~= 0.746 kW (~0.85 kW input with motor efficiency)
  const hourlyPowerCost =
    input.powerSource === 'electric'
      ? Math.max(0, input.pumpHp) * 0.82 * Math.max(0, input.unitRate)
      : Math.max(0, input.dieselLph) * Math.max(0, input.unitRate);

  const costPerIrrigation = pumpHoursPerIrrigation * hourlyPowerCost;
  const monthlyPumpCost = monthlyPumpHours * hourlyPowerCost;

  return {
    waterNeededLitres: Math.round(grossLitres),
    waterM3: Math.round((grossLitres / 1000) * 10) / 10,
    monthlyWaterLitres: Math.round(monthlyWaterLitres),
    pumpHoursPerIrrigation: Math.round(pumpHoursPerIrrigation * 10) / 10,
    monthlyPumpHours: Math.round(monthlyPumpHours * 10) / 10,
    costPerIrrigation: Math.round(costPerIrrigation),
    monthlyPumpCost: Math.round(monthlyPumpCost),
  };
}

export interface CropNpkPreset {
  crop: string;
  nPerAcreKg: number;
  pPerAcreKg: number;
  kPerAcreKg: number;
}

export const CROP_NPK_PRESETS: CropNpkPreset[] = [
  { crop: 'Paddy (Irrigated)', nPerAcreKg: 60, pPerAcreKg: 20, kPerAcreKg: 20 },
  { crop: 'Sugarcane', nPerAcreKg: 110, pPerAcreKg: 25, kPerAcreKg: 45 },
  { crop: 'Maize (Hybrid)', nPerAcreKg: 55, pPerAcreKg: 25, kPerAcreKg: 20 },
  { crop: 'Banana', nPerAcreKg: 100, pPerAcreKg: 30, kPerAcreKg: 120 },
  { crop: 'Groundnut', nPerAcreKg: 10, pPerAcreKg: 20, kPerAcreKg: 30 },
  { crop: 'Cotton', nPerAcreKg: 48, pPerAcreKg: 24, kPerAcreKg: 24 },
];

export interface FertilizerPlanInput {
  areaAcres: number;
  nPerAcreKg: number;
  pPerAcreKg: number;
  kPerAcreKg: number;
  ureaPricePer45KgBag: number;
  dapPricePer50KgBag: number;
  mopPricePer50KgBag: number;
}

export interface FertilizerPlanResult {
  dapKg: number;
  ureaKg: number;
  mopKg: number;
  dapBags: number;
  ureaBags: number;
  mopBags: number;
  dapCost: number;
  ureaCost: number;
  mopCost: number;
  totalFertilizerCost: number;
}

// Nutrient contents: DAP = 18% N, 46% P2O5 | Urea = 46% N | MOP = 60% K2O
export function calculateFertilizerRequirement(
  input: FertilizerPlanInput
): FertilizerPlanResult {
  const acres = Math.max(0, input.areaAcres);
  const targetN = Math.max(0, input.nPerAcreKg) * acres;
  const targetP = Math.max(0, input.pPerAcreKg) * acres;
  const targetK = Math.max(0, input.kPerAcreKg) * acres;

  const dapKg = targetP / 0.46;
  const nFromDap = dapKg * 0.18;
  const remainingN = Math.max(0, targetN - nFromDap);
  const ureaKg = remainingN / 0.46;
  const mopKg = targetK / 0.6;

  const dapBags = dapKg / 50;
  const ureaBags = ureaKg / 45;
  const mopBags = mopKg / 50;

  const dapCost = Math.round(dapBags * Math.max(0, input.dapPricePer50KgBag));
  const ureaCost = Math.round(ureaBags * Math.max(0, input.ureaPricePer45KgBag));
  const mopCost = Math.round(mopBags * Math.max(0, input.mopPricePer50KgBag));

  return {
    dapKg: Math.round(dapKg * 10) / 10,
    ureaKg: Math.round(ureaKg * 10) / 10,
    mopKg: Math.round(mopKg * 10) / 10,
    dapBags: Math.round(dapBags * 100) / 100,
    ureaBags: Math.round(ureaBags * 100) / 100,
    mopBags: Math.round(mopBags * 100) / 100,
    dapCost,
    ureaCost,
    mopCost,
    totalFertilizerCost: dapCost + ureaCost + mopCost,
  };
}
