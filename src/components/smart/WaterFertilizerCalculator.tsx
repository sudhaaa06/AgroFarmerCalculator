import React, { useMemo, useState } from 'react';
import { Droplets, FileText, PackageCheck, Volume2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatINR, formatNumber } from '../../utils/format';
import { exportPdfReport } from '../../utils/pdfReport';
import { speakText } from '../../utils/voiceAssistant';
import {
  calculateFertilizerRequirement,
  calculateIrrigationRequirement,
  CROP_NPK_PRESETS,
  IrrigationMethod,
} from '../../utils/waterFertilizerCalc';

export const WaterFertilizerCalculator: React.FC = () => {
  const { settings, showToast } = useApp();
  const [tab, setTab] = useState<'water' | 'fertilizer'>('water');

  // Irrigation state
  const [waterAcres, setWaterAcres] = useState('2');
  const [mmDepth, setMmDepth] = useState('45');
  const [irrigPerMonth, setIrrigPerMonth] = useState('4');
  const [method, setMethod] = useState<IrrigationMethod>('drip');
  const [pumpFlowLpm, setPumpFlowLpm] = useState('350');
  const [powerSource, setPowerSource] = useState<'electric' | 'diesel'>('electric');
  const [pumpHp, setPumpHp] = useState('5');
  const [unitRate, setUnitRate] = useState('6');
  const [dieselLph, setDieselLph] = useState('1.4');

  // Fertilizer state
  const [fertAcres, setFertAcres] = useState('2');
  const [presetCrop, setPresetCrop] = useState(CROP_NPK_PRESETS[0].crop);
  const [nPerAcre, setNPerAcre] = useState('60');
  const [pPerAcre, setPPerAcre] = useState('20');
  const [kPerAcre, setKPerAcre] = useState('20');
  const [ureaPrice, setUreaPrice] = useState('266.5');
  const [dapPrice, setDapPrice] = useState('1350');
  const [mopPrice, setMopPrice] = useState('1700');

  const waterRes = useMemo(
    () =>
      calculateIrrigationRequirement({
        areaAcres: Number(waterAcres) || 0,
        cropMmPerIrrigation: Number(mmDepth) || 0,
        irrigationsPerMonth: Number(irrigPerMonth) || 0,
        method,
        pumpFlowLpm: Number(pumpFlowLpm) || 350,
        powerSource,
        pumpHp: Number(pumpHp) || 5,
        unitRate: Number(unitRate) || 0,
        dieselLph: Number(dieselLph) || 1.4,
      }),
    [waterAcres, mmDepth, irrigPerMonth, method, pumpFlowLpm, powerSource, pumpHp, unitRate, dieselLph]
  );

  const fertRes = useMemo(
    () =>
      calculateFertilizerRequirement({
        areaAcres: Number(fertAcres) || 0,
        nPerAcreKg: Number(nPerAcre) || 0,
        pPerAcreKg: Number(pPerAcre) || 0,
        kPerAcreKg: Number(kPerAcre) || 0,
        ureaPricePer45KgBag: Number(ureaPrice) || 266.5,
        dapPricePer50KgBag: Number(dapPrice) || 1350,
        mopPricePer50KgBag: Number(mopPrice) || 1700,
      }),
    [fertAcres, nPerAcre, pPerAcre, kPerAcre, ureaPrice, dapPrice, mopPrice]
  );

  const handlePresetChange = (crop: string) => {
    setPresetCrop(crop);
    const p = CROP_NPK_PRESETS.find((x) => x.crop === crop);
    if (p) {
      setNPerAcre(String(p.nPerAcreKg));
      setPPerAcre(String(p.pPerAcreKg));
      setKPerAcre(String(p.kPerAcreKg));
    }
  };

  const handleSpeak = () => {
    const text =
      tab === 'water'
        ? `Irrigation requirement is ${formatNumber(waterRes.waterNeededLitres)} litres. Pump runtime is ${waterRes.pumpHoursPerIrrigation} hours. Monthly pump cost is ${waterRes.monthlyPumpCost} rupees.`
        : `Fertilizer required for ${fertAcres} acres: Urea ${fertRes.ureaKg} kg, DAP ${fertRes.dapKg} kg, MOP ${fertRes.mopKg} kg. Total cost ${fertRes.totalFertilizerCost} rupees.`;
    if (!speakText(text, settings.language)) {
      showToast('Voice playback unavailable', 'info');
    }
  };

  const handlePdf = () => {
    exportPdfReport(
      tab === 'water'
        ? {
            title: 'Irrigation & Pump Cost Report',
            farmerName: settings.farmerName || undefined,
            summaryCards: [
              {
                label: 'Water per Irrigation',
                value: `${formatNumber(waterRes.waterNeededLitres)} L (${waterRes.waterM3} m³)`,
                highlight: true,
              },
              { label: 'Pump Time / Turn', value: `${waterRes.pumpHoursPerIrrigation} hrs` },
              { label: 'Monthly Pump Cost', value: formatINR(waterRes.monthlyPumpCost) },
            ],
            sections: [
              {
                heading: 'Irrigation Parameters',
                rows: [
                  { label: 'Farm Area', value: `${waterAcres} acres` },
                  { label: 'Irrigation Method', value: method.toUpperCase() },
                  { label: 'Pump Flow Rate', value: `${pumpFlowLpm} L/min (${pumpHp} HP ${powerSource})` },
                  { label: 'Monthly Water Volume', value: `${formatNumber(waterRes.monthlyWaterLitres)} L` },
                ],
              },
            ],
          }
        : {
            title: `Fertilizer Requirement Plan (${presetCrop})`,
            farmerName: settings.farmerName || undefined,
            summaryCards: [
              {
                label: 'Total Fertilizer Expense',
                value: formatINR(fertRes.totalFertilizerCost),
                highlight: true,
              },
              { label: 'Urea (45 kg)', value: `${fertRes.ureaKg} kg (${fertRes.ureaBags} bags)` },
              { label: 'DAP + MOP (50 kg)', value: `${fertRes.dapKg} kg + ${fertRes.mopKg} kg` },
            ],
            sections: [
              {
                heading: 'Bag & Cost Breakdown',
                rows: [
                  { label: 'Urea Cost', value: formatINR(fertRes.ureaCost) },
                  { label: 'DAP Cost', value: formatINR(fertRes.dapCost) },
                  { label: 'MOP Cost', value: formatINR(fertRes.mopCost) },
                ],
              },
            ],
          }
    );
  };

  return (
    <div className="space-y-5">
      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-1">
          <button
            type="button"
            onClick={() => setTab('water')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold ${
              tab === 'water'
                ? 'bg-[#15803D] text-white'
                : 'text-gray-600 dark:text-gray-300'
            }`}
          >
            <Droplets className="w-4 h-4" />
            <span>Irrigation &amp; Pump Cost</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('fertilizer')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold ${
              tab === 'fertilizer'
                ? 'bg-[#15803D] text-white'
                : 'text-gray-600 dark:text-gray-300'
            }`}
          >
            <PackageCheck className="w-4 h-4" />
            <span>Fertilizer Qty &amp; Expense</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSpeak}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300 text-xs font-bold"
          >
            <Volume2 className="w-4 h-4" />
            <span>Speak</span>
          </button>
          <button
            type="button"
            onClick={handlePdf}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-xs font-bold"
          >
            <FileText className="w-4 h-4 text-[#15803D]" />
            <span>PDF Report</span>
          </button>
        </div>
      </div>

      {tab === 'water' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 mb-1">
                Irrigated Area (Acres)
              </label>
              <input
                type="number"
                step="0.25"
                value={waterAcres}
                onChange={(e) => setWaterAcres(e.target.value)}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2.5 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 mb-1">
                Irrigation Method
              </label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value as IrrigationMethod)}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2.5 text-sm font-semibold"
              >
                <option value="drip">Drip Irrigation (92% eff.)</option>
                <option value="sprinkler">Sprinkler (80% eff.)</option>
                <option value="furrow">Furrow / Ridges (68% eff.)</option>
                <option value="flood">Flood Basin (55% eff.)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 mb-1">
                Crop Water Depth (mm / irrigation)
              </label>
              <input
                type="number"
                value={mmDepth}
                onChange={(e) => setMmDepth(e.target.value)}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2.5 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 mb-1">
                Irrigations / Month
              </label>
              <input
                type="number"
                value={irrigPerMonth}
                onChange={(e) => setIrrigPerMonth(e.target.value)}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2.5 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 mb-1">
                Pump Discharge (Litres / Min)
              </label>
              <input
                type="number"
                value={pumpFlowLpm}
                onChange={(e) => setPumpFlowLpm(e.target.value)}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2.5 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 mb-1">
                Pump Power Source
              </label>
              <select
                value={powerSource}
                onChange={(e) => setPowerSource(e.target.value as 'electric' | 'diesel')}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2.5 text-sm font-semibold"
              >
                <option value="electric">Electric Motor (HP / ₹ per kWh)</option>
                <option value="diesel">Diesel Pump (Litres/hr)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 mb-1">
                {powerSource === 'electric' ? 'Motor HP' : 'Diesel Used (L/hr)'}
              </label>
              <input
                type="number"
                step="0.1"
                value={powerSource === 'electric' ? pumpHp : dieselLph}
                onChange={(e) =>
                  powerSource === 'electric'
                    ? setPumpHp(e.target.value)
                    : setDieselLph(e.target.value)
                }
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2.5 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 mb-1">
                {powerSource === 'electric' ? 'Electricity Rate (₹/kWh, 0 if Free)' : 'Diesel Price (₹/L)'}
              </label>
              <input
                type="number"
                step="0.5"
                value={unitRate}
                onChange={(e) => setUnitRate(e.target.value)}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2.5 text-sm font-bold"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl bg-gradient-to-br from-[#14532D] to-sky-800 text-white p-5 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wide text-emerald-200">
                Gross Water Needed per Irrigation
              </p>
              <p className="text-3xl font-extrabold">
                {formatNumber(waterRes.waterNeededLitres)} Litres
              </p>
              <p className="text-sm text-sky-100">
                {waterRes.waterM3} m³ • Monthly total: {formatNumber(waterRes.monthlyWaterLitres)} L
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4">
                <p className="text-xs text-gray-500">Pump Hours / Irrigation</p>
                <p className="text-xl font-extrabold text-gray-900 dark:text-white mt-1">
                  {waterRes.pumpHoursPerIrrigation} hrs
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {waterRes.monthlyPumpHours} hrs/month
                </p>
              </div>
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4">
                <p className="text-xs text-gray-500">Monthly Pump Cost</p>
                <p className="text-xl font-extrabold text-[#15803D] dark:text-emerald-400 mt-1">
                  {formatINR(waterRes.monthlyPumpCost)}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {formatINR(waterRes.costPerIrrigation)} / irrigation
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 mb-1">
                Crop NPK Recommendation Preset
              </label>
              <select
                value={presetCrop}
                onChange={(e) => handlePresetChange(e.target.value)}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2.5 text-sm font-semibold"
              >
                {CROP_NPK_PRESETS.map((p) => (
                  <option key={p.crop} value={p.crop}>
                    {p.crop} ({p.nPerAcreKg}:{p.pPerAcreKg}:{p.kPerAcreKg} kg/ac)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 mb-1">
                Farm Area (Acres)
              </label>
              <input
                type="number"
                step="0.25"
                value={fertAcres}
                onChange={(e) => setFertAcres(e.target.value)}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2.5 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 mb-1">
                Nitrogen (N kg/acre)
              </label>
              <input
                type="number"
                value={nPerAcre}
                onChange={(e) => setNPerAcre(e.target.value)}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2.5 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 mb-1">
                Phosphorus (P₂O₅ kg/acre)
              </label>
              <input
                type="number"
                value={pPerAcre}
                onChange={(e) => setPPerAcre(e.target.value)}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2.5 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 mb-1">
                Potash (K₂O kg/acre)
              </label>
              <input
                type="number"
                value={kPerAcre}
                onChange={(e) => setKPerAcre(e.target.value)}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2.5 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 mb-1">
                Urea 45kg Bag Rate (₹)
              </label>
              <input
                type="number"
                step="0.5"
                value={ureaPrice}
                onChange={(e) => setUreaPrice(e.target.value)}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2.5 text-sm font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 mb-1">
                DAP 50kg Bag Rate (₹)
              </label>
              <input
                type="number"
                value={dapPrice}
                onChange={(e) => setDapPrice(e.target.value)}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2.5 text-sm font-bold"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-gray-600 dark:text-gray-300 mb-1">
                MOP 50kg Bag Rate (₹)
              </label>
              <input
                type="number"
                value={mopPrice}
                onChange={(e) => setMopPrice(e.target.value)}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2.5 text-sm font-bold"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl bg-gradient-to-br from-[#14532D] to-[#15803D] text-white p-5 space-y-1">
              <p className="text-xs font-bold uppercase tracking-wide text-emerald-200">
                Total Estimated Fertilizer Expense
              </p>
              <p className="text-3xl font-extrabold text-[#FDE047]">
                {formatINR(fertRes.totalFertilizerCost)}
              </p>
              <p className="text-xs text-emerald-100">
                Calculated for {fertAcres} acres ({presetCrop})
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4">
                <p className="text-xs text-gray-500">Urea (45 kg)</p>
                <p className="text-lg font-extrabold text-gray-900 dark:text-white mt-1">
                  {fertRes.ureaKg} kg
                </p>
                <p className="text-xs font-semibold text-[#15803D]">
                  {fertRes.ureaBags} bags • {formatINR(fertRes.ureaCost)}
                </p>
              </div>
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4">
                <p className="text-xs text-gray-500">DAP (50 kg)</p>
                <p className="text-lg font-extrabold text-gray-900 dark:text-white mt-1">
                  {fertRes.dapKg} kg
                </p>
                <p className="text-xs font-semibold text-[#15803D]">
                  {fertRes.dapBags} bags • {formatINR(fertRes.dapCost)}
                </p>
              </div>
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4">
                <p className="text-xs text-gray-500">MOP (50 kg)</p>
                <p className="text-lg font-extrabold text-gray-900 dark:text-white mt-1">
                  {fertRes.mopKg} kg
                </p>
                <p className="text-xs font-semibold text-[#15803D]">
                  {fertRes.mopBags} bags • {formatINR(fertRes.mopCost)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
