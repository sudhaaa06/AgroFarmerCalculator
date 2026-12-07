import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  FileText,
  LandPlot,
  Plus,
  Sprout,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { TAMIL_NADU_DISTRICTS } from '../../data/tamilNaduPlaces';
import { formatDateDisplay, formatINR, getTodayISO } from '../../utils/format';
import {
  buildCropExpenseReportOptions,
  buildIncomeAndProfitLossReportOptions,
  buildLandReportOptions,
  exportPdfReport,
} from '../../utils/pdfReport';

export const FarmManagementPage: React.FC = () => {
  const {
    landRecords,
    addLandRecord,
    deleteLandRecord,
    harvestRecords,
    addHarvestRecord,
    toggleHarvestStatus,
    deleteHarvestRecord,
    cropExpenses,
    generalExpenses,
    savedCalculations,
    settings,
    openCalculator,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<'overview' | 'land' | 'harvest'>('overview');

  // Land form
  const [plotName, setPlotName] = useState('');
  const [surveyNumber, setSurveyNumber] = useState('');
  const [village, setVillage] = useState('');
  const [district, setDistrict] = useState('Thanjavur');
  const [areaAcres, setAreaAcres] = useState('2.5');
  const [soilType, setSoilType] = useState('Clay Loam');
  const [irrigationType, setIrrigationType] = useState('Canal / Borewell');

  // Harvest form
  const [cropName, setCropName] = useState('Paddy');
  const [selectedPlotId, setSelectedPlotId] = useState('');
  const [season, setSeason] = useState('Samba / Kharif');
  const [harvestAcres, setHarvestAcres] = useState('2.5');
  const [sowingDate, setSowingDate] = useState(getTodayISO());
  const [yieldQuintals, setYieldQuintals] = useState('45');
  const [pricePerQuintal, setPricePerQuintal] = useState('2365');
  const [totalExpenseInput, setTotalExpenseInput] = useState('52000');
  const [status, setStatus] = useState<'growing' | 'harvested'>('harvested');

  const analytics = useMemo(() => {
    const totalAcres = landRecords.reduce((s, r) => s + r.areaAcres, 0);
    const hIncome = harvestRecords.reduce((s, h) => s + h.grossIncome, 0);
    const hExpense = harvestRecords.reduce((s, h) => s + h.totalExpense, 0);
    const cExpense = cropExpenses.reduce((s, c) => s + c.totalExpense, 0);
    const cIncome = cropExpenses.reduce((s, c) => s + c.expectedIncome, 0);
    const gExpense = generalExpenses.reduce((s, e) => s + e.amount, 0);

    const grossIncome = hIncome > 0 ? hIncome : cIncome;
    const totalCost = (hExpense > 0 ? hExpense : cExpense) + gExpense;
    const netPL = grossIncome - totalCost;

    const cropChartMap = new Map<string, { crop: string; Income: number; Expense: number }>();
    harvestRecords.forEach((h) => {
      const existing = cropChartMap.get(h.cropName) ?? {
        crop: h.cropName,
        Income: 0,
        Expense: 0,
      };
      existing.Income += h.grossIncome;
      existing.Expense += h.totalExpense;
      cropChartMap.set(h.cropName, existing);
    });
    cropExpenses.forEach((c) => {
      if (cropChartMap.has(c.cropName)) return;
      cropChartMap.set(c.cropName, {
        crop: c.cropName,
        Income: c.expectedIncome,
        Expense: c.totalExpense,
      });
    });

    return {
      totalAcres,
      grossIncome,
      totalCost,
      netPL,
      chartData: Array.from(cropChartMap.values()).slice(0, 6),
    };
  }, [landRecords, harvestRecords, cropExpenses, generalExpenses]);

  const handleAddLand = (e: React.FormEvent) => {
    e.preventDefault();
    const acresNum = Number(areaAcres);
    if (!plotName.trim() || !Number.isFinite(acresNum) || acresNum <= 0) {
      showToast('Enter a valid plot name and area in acres', 'error');
      return;
    }
    addLandRecord({
      plotName: plotName.trim(),
      surveyNumber: surveyNumber.trim() || undefined,
      village: village.trim() || undefined,
      district,
      areaAcres: acresNum,
      soilType,
      irrigationType,
    });
    setPlotName('');
    setSurveyNumber('');
    setVillage('');
  };

  const handleAddHarvest = (e: React.FormEvent) => {
    e.preventDefault();
    const acresNum = Number(harvestAcres) || 1;
    const yieldQ = Math.max(0, Number(yieldQuintals) || 0);
    const priceQ = Math.max(0, Number(pricePerQuintal) || 0);
    const exp = Math.max(0, Number(totalExpenseInput) || 0);
    const grossIncome = Math.round(yieldQ * priceQ);
    const netProfitOrLoss = grossIncome - exp;
    const linkedPlot = landRecords.find((l) => l.id === selectedPlotId);

    if (!cropName.trim()) {
      showToast('Enter crop name', 'error');
      return;
    }

    addHarvestRecord({
      landRecordId: linkedPlot?.id,
      plotName: linkedPlot?.plotName || undefined,
      cropName: cropName.trim(),
      season: season.trim() || undefined,
      areaAcres: acresNum,
      sowingDate,
      harvestDate: status === 'harvested' ? getTodayISO() : undefined,
      yieldQuintals: yieldQ,
      pricePerQuintal: priceQ,
      grossIncome,
      totalExpense: exp,
      netProfitOrLoss,
      status,
    });
  };

  return (
    <div className="space-y-5">
      {/* Sub-navigation + PDF Quick Export */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="inline-flex rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-1">
          {[
            { id: 'overview', label: 'P&L & Analytics' },
            { id: 'land', label: `Land Records (${landRecords.length})` },
            { id: 'harvest', label: `Crops & Harvest (${harvestRecords.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                tab === t.id
                  ? 'bg-[#15803D] text-white'
                  : 'text-gray-600 dark:text-gray-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              exportPdfReport(
                buildIncomeAndProfitLossReportOptions(
                  harvestRecords,
                  cropExpenses,
                  generalExpenses,
                  settings.farmerName,
                  settings.location
                )
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300 text-xs font-bold"
          >
            <FileText className="w-4 h-4" />
            <span>P&amp;L PDF Report</span>
          </button>
          <button
            type="button"
            onClick={() =>
              exportPdfReport(
                buildCropExpenseReportOptions(
                  cropExpenses,
                  generalExpenses,
                  settings.farmerName,
                  settings.location
                )
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-xs font-bold"
          >
            <FileText className="w-4 h-4 text-[#15803D]" />
            <span>Expense PDF</span>
          </button>
        </div>
      </div>

      {/* Overview & Analytics */}
      {tab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4">
              <p className="text-xs text-gray-500">Tracked Land Area</p>
              <p className="text-2xl font-extrabold text-gray-900 dark:text-white mt-1">
                {analytics.totalAcres.toFixed(2)} ac
              </p>
              <p className="text-xs text-gray-400">{landRecords.length} plot(s)</p>
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4">
              <p className="text-xs text-gray-500">Gross Farm Income</p>
              <p className="text-2xl font-extrabold text-[#15803D] dark:text-emerald-400 mt-1">
                {formatINR(analytics.grossIncome)}
              </p>
              <p className="text-xs text-gray-400">{harvestRecords.length} harvest record(s)</p>
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4">
              <p className="text-xs text-gray-500">Total Expenditure</p>
              <p className="text-2xl font-extrabold text-amber-600 mt-1">
                {formatINR(analytics.totalCost)}
              </p>
              <p className="text-xs text-gray-400">
                {cropExpenses.length} crop + {generalExpenses.length} general
              </p>
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4">
              <p className="text-xs text-gray-500">Net Profit / Loss</p>
              <p
                className={`text-2xl font-extrabold mt-1 ${
                  analytics.netPL >= 0 ? 'text-[#15803D]' : 'text-red-600'
                }`}
              >
                {formatINR(analytics.netPL)}
              </p>
              <p className="text-xs text-gray-400">
                {analytics.netPL >= 0 ? 'Surplus Margin' : 'Net Deficit'}
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[#15803D]" />
                <span>Crop-Wise Income vs Expenditure</span>
              </h3>
              <button
                type="button"
                onClick={() => openCalculator('crop-expenses')}
                className="text-xs font-bold text-[#15803D] hover:underline"
              >
                + Add Detailed Crop Expense
              </button>
            </div>

            {analytics.chartData.length === 0 ? (
              <div className="rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-dashed border-gray-200 dark:border-gray-700 p-8 text-center space-y-2">
                <p className="text-sm font-bold text-gray-700 dark:text-gray-200">
                  No crop harvest or expense records yet
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Add your land plots and harvest lots in the tabs above to generate visual P&amp;L analytics.
                </p>
              </div>
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.chartData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="crop" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(val: number) => formatINR(val)} />
                    <Legend />
                    <Bar dataKey="Income" fill="#15803D" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="Expense" fill="#F59E0B" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Multiple Land Records */}
      {tab === 'land' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <form
            onSubmit={handleAddLand}
            className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-3 h-fit"
          >
            <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <LandPlot className="w-5 h-5 text-[#15803D]" />
              <span>Add Farm Land Plot</span>
            </h3>
            <input
              type="text"
              placeholder="Plot Name (e.g., North Borewell Field)"
              value={plotName}
              onChange={(e) => setPlotName(e.target.value)}
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="number"
                step="0.01"
                placeholder="Area (Acres)"
                value={areaAcres}
                onChange={(e) => setAreaAcres(e.target.value)}
                className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Survey / Patta No."
                value={surveyNumber}
                onChange={(e) => setSurveyNumber(e.target.value)}
                className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="Village / Firka"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
              />
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
              >
                {TAMIL_NADU_DISTRICTS.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={soilType}
                onChange={(e) => setSoilType(e.target.value)}
                className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
              >
                <option value="Clay Loam">Clay Loam</option>
                <option value="Red Loam">Red Loam</option>
                <option value="Black Cotton">Black Cotton</option>
                <option value="Sandy Loam">Sandy Loam</option>
                <option value="Alluvial">Alluvial</option>
              </select>
              <select
                value={irrigationType}
                onChange={(e) => setIrrigationType(e.target.value)}
                className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
              >
                <option value="Canal / Borewell">Canal / Borewell</option>
                <option value="Drip Irrigated">Drip Irrigated</option>
                <option value="Open Well">Open Well</option>
                <option value="Rainfed">Rainfed</option>
              </select>
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-sm font-bold"
            >
              <Plus className="w-4 h-4" />
              <span>Save Land Plot</span>
            </button>
          </form>

          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-gray-900 dark:text-white">
                Registered Land Plots ({landRecords.length})
              </h3>
              <button
                type="button"
                onClick={() =>
                  exportPdfReport(
                    buildLandReportOptions(
                      savedCalculations,
                      landRecords,
                      settings.farmerName,
                      settings.location
                    )
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-xs font-bold"
              >
                <FileText className="w-3.5 h-3.5 text-[#15803D]" />
                <span>Land PDF Report</span>
              </button>
            </div>

            {landRecords.length === 0 ? (
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 p-8 text-center">
                <p className="text-sm font-bold text-gray-700 dark:text-gray-300">
                  No land records saved yet
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Register your plots to track soil, irrigation, survey numbers, and plot-wise harvests.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {landRecords.map((plot) => (
                  <div
                    key={plot.id}
                    className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-bold text-gray-900 dark:text-white">
                          {plot.plotName}
                        </h4>
                        <p className="text-xs text-gray-500">
                          {[plot.village, plot.district].filter(Boolean).join(', ')}
                          {plot.surveyNumber ? ` • Survey ${plot.surveyNumber}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteLandRecord(plot.id)}
                        className="p-1.5 text-gray-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-800 text-xs">
                      <span className="font-extrabold text-[#15803D] dark:text-emerald-400">
                        {plot.areaAcres.toFixed(2)} Acres ({(plot.areaAcres * 100).toFixed(0)} cents)
                      </span>
                      <span className="text-gray-500">
                        {plot.soilType} • {plot.irrigationType}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Crops & Harvest History */}
      {tab === 'harvest' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <form
            onSubmit={handleAddHarvest}
            className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-3 h-fit"
          >
            <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Sprout className="w-5 h-5 text-[#15803D]" />
              <span>Record Crop / Harvest Lot</span>
            </h3>
            <input
              type="text"
              placeholder="Crop Name (e.g., Paddy ADT 43)"
              value={cropName}
              onChange={(e) => setCropName(e.target.value)}
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
            />
            {landRecords.length > 0 && (
              <select
                value={selectedPlotId}
                onChange={(e) => setSelectedPlotId(e.target.value)}
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
              >
                <option value="">Link to Land Plot (Optional)</option>
                {landRecords.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.plotName} ({l.areaAcres} ac)
                  </option>
                ))}
              </select>
            )}
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="Season"
                value={season}
                onChange={(e) => setSeason(e.target.value)}
                className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
              />
              <input
                type="number"
                step="0.25"
                placeholder="Acres"
                value={harvestAcres}
                onChange={(e) => setHarvestAcres(e.target.value)}
                className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-gray-500 mb-1">Yield (Quintals)</label>
                <input
                  type="number"
                  step="0.5"
                  value={yieldQuintals}
                  onChange={(e) => setYieldQuintals(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] text-gray-500 mb-1">Rate (₹/Quintal)</label>
                <input
                  type="number"
                  value={pricePerQuintal}
                  onChange={(e) => setPricePerQuintal(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-gray-500 mb-1">Total Expense (₹)</label>
                <input
                  type="number"
                  value={totalExpenseInput}
                  onChange={(e) => setTotalExpenseInput(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] text-gray-500 mb-1">Sowing Date</label>
                <input
                  type="date"
                  value={sowingDate}
                  onChange={(e) => setSowingDate(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'growing' | 'harvested')}
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm font-semibold"
            >
              <option value="harvested">Harvested (Income Realized)</option>
              <option value="growing">Currently Growing</option>
            </select>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-sm font-bold"
            >
              <Plus className="w-4 h-4" />
              <span>Save Crop Record</span>
            </button>
          </form>

          <div className="lg:col-span-2 space-y-3">
            {harvestRecords.length === 0 ? (
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 p-8 text-center">
                <p className="text-sm font-bold text-gray-700 dark:text-gray-300">
                  No harvest history recorded yet
                </p>
              </div>
            ) : (
              harvestRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                            rec.status === 'harvested'
                              ? 'bg-[#DCFCE7] text-[#14532D]'
                              : 'bg-sky-100 text-sky-800'
                          }`}
                        >
                          {rec.status === 'harvested' ? 'Harvested' : 'Growing'}
                        </span>
                        {rec.season && (
                          <span className="text-xs text-gray-500">{rec.season}</span>
                        )}
                        {rec.plotName && (
                          <span className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                            • {rec.plotName}
                          </span>
                        )}
                      </div>
                      <h4 className="text-base font-bold text-gray-900 dark:text-white mt-1">
                        {rec.cropName} ({rec.areaAcres} acres)
                      </h4>
                      <p className="text-xs text-gray-500">
                        Yield: {rec.yieldQuintals} qtl @ {formatINR(rec.pricePerQuintal)}/qtl
                        {rec.sowingDate ? ` • Sown ${formatDateDisplay(rec.sowingDate)}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleHarvestStatus(rec.id)}
                        className="px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-gray-800 text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
                        <span>{rec.status === 'growing' ? 'Mark Harvested' : 'Set Growing'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteHarvestRecord(rec.id)}
                        className="p-1.5 text-gray-400 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#F8FAF7] dark:bg-gray-800/70 p-2.5 text-xs">
                    <div>
                      <span className="text-gray-500 block">Gross Income</span>
                      <strong className="text-gray-900 dark:text-white">
                        {formatINR(rec.grossIncome)}
                      </strong>
                    </div>
                    <div>
                      <span className="text-gray-500 block">Expense</span>
                      <strong className="text-amber-600">
                        {formatINR(rec.totalExpense)}
                      </strong>
                    </div>
                    <div>
                      <span className="text-gray-500 block">Net Profit/Loss</span>
                      <strong
                        className={
                          rec.netProfitOrLoss >= 0 ? 'text-[#15803D]' : 'text-red-600'
                        }
                      >
                        {formatINR(rec.netProfitOrLoss)}
                      </strong>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
