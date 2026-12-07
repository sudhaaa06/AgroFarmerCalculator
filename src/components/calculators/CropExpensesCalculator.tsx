import React, { useEffect, useMemo, useState } from 'react';
import { BookmarkPlus, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CropExpenseBreakdown } from '../../types/calculator';
import {
  calculateCropExpenses,
  CROP_EXPENSE_FIELDS,
} from '../../utils/calculations';
import { formatDateDisplay, formatINR, formatNumber, getTodayISO } from '../../utils/format';
import { parseNum, validateOptionalNonNegative, validatePositive } from '../../utils/validation';
import { CalculatorShell } from '../ui/CalculatorShell';
import { FormField } from '../ui/FormField';
import { EmptyResultState, HeroResult, ResultStat } from '../ui/ResultCard';

const EMPTY_BREAKDOWN: Record<keyof CropExpenseBreakdown, string> = {
  landPreparation: '5000',
  seeds: '3000',
  fertilizers: '6000',
  pesticides: '2500',
  irrigation: '2000',
  labour: '9000',
  harvesting: '5500',
  transportation: '2000',
  other: '1000',
};

export const CropExpensesCalculator: React.FC = () => {
  const {
    cropExpenses,
    addCropExpenseRecord,
    deleteCropExpenseRecord,
    pendingRestore,
    clearPendingRestore,
  } = useApp();

  const [cropName, setCropName] = useState('Paddy');
  const [season, setSeason] = useState('Kharif 2026');
  const [landArea, setLandArea] = useState('2');
  const [expectedIncome, setExpectedIncome] = useState('95000');
  const [fields, setFields] = useState<Record<keyof CropExpenseBreakdown, string>>(
    EMPTY_BREAKDOWN
  );

  useEffect(() => {
    if (
      pendingRestore &&
      pendingRestore.calculatorId === 'crop-expenses' &&
      pendingRestore.rawData
    ) {
      const r = pendingRestore.rawData;
      if (r.cropName !== undefined) setCropName(String(r.cropName));
      if (r.season !== undefined) setSeason(String(r.season));
      if (r.landArea !== undefined) setLandArea(String(r.landArea));
      if (r.expectedIncome !== undefined) setExpectedIncome(String(r.expectedIncome));
      if (r.fields && typeof r.fields === 'object') {
        setFields(r.fields as Record<keyof CropExpenseBreakdown, string>);
      }
      clearPendingRestore();
    }
  }, [pendingRestore, clearPendingRestore]);

  const errors = useMemo(() => {
    const map: Record<string, string | null> = {
      cropName: cropName.trim() === '' ? 'Please enter a crop name.' : null,
      landArea: validatePositive(landArea, 'Land area', false),
      expectedIncome: validateOptionalNonNegative(
        expectedIncome,
        'Expected crop income'
      ),
    };
    for (const f of CROP_EXPENSE_FIELDS) {
      map[f.key] = validateOptionalNonNegative(fields[f.key], f.label);
    }
    return map;
  }, [cropName, landArea, expectedIncome, fields]);

  const hasError = Object.values(errors).some(Boolean);

  const numericBreakdown = useMemo(() => {
    const out = {} as CropExpenseBreakdown;
    for (const f of CROP_EXPENSE_FIELDS) {
      const raw = fields[f.key];
      out[f.key] = raw.trim() === '' ? 0 : parseNum(raw);
    }
    return out;
  }, [fields]);

  const result = useMemo(() => {
    if (hasError) return null;
    return calculateCropExpenses({
      landAreaAcres: parseNum(landArea),
      expenses: numericBreakdown,
      expectedCropIncome:
        expectedIncome.trim() === '' ? 0 : parseNum(expectedIncome),
    });
  }, [hasError, landArea, numericBreakdown, expectedIncome]);

  const handleFieldChange = (key: keyof CropExpenseBreakdown, value: string) => {
    setFields((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveCropRecord = () => {
    if (!result) return;
    addCropExpenseRecord({
      cropName: cropName.trim(),
      landAreaAcres: parseNum(landArea),
      season: season.trim() || 'Current Season',
      expenses: numericBreakdown,
      totalExpense: result.totalCultivationExpenses,
      costPerAcre: result.costPerAcre,
      expectedIncome: result.expectedCropIncome,
      netProfitOrLoss: result.estimatedProfitOrLoss,
      date: getTodayISO(),
    });
  };

  const handleReset = () => {
    setCropName('');
    setSeason('');
    setLandArea('');
    setExpectedIncome('0');
    setFields({
      landPreparation: '0',
      seeds: '0',
      fertilizers: '0',
      pesticides: '0',
      irrigation: '0',
      labour: '0',
      harvesting: '0',
      transportation: '0',
      other: '0',
    });
  };

  const handleSample = () => {
    setCropName('Sugarcane');
    setSeason('2026 Annual');
    setLandArea('3.5');
    setExpectedIncome('420000');
    setFields({
      landPreparation: '16000',
      seeds: '28000',
      fertilizers: '24000',
      pesticides: '8500',
      irrigation: '12000',
      labour: '45000',
      harvesting: '52000',
      transportation: '18000',
      other: '5000',
    });
  };

  const saveData = result
    ? {
        defaultTitle: `${cropName} Cultivation (${landArea} Acres)`,
        primaryLabel: result.isProfit ? 'Estimated Profit' : 'Estimated Loss',
        primaryValue: formatINR(Math.abs(result.estimatedProfitOrLoss)),
        inputsSummary: [
          { label: 'Crop', value: `${cropName} (${season || 'Season'})` },
          { label: 'Land Area', value: `${landArea} Acres` },
          { label: 'Expected Crop Income', value: formatINR(result.expectedCropIncome) },
        ],
        resultsSummary: [
          { label: 'Total Cultivation Expenses', value: formatINR(result.totalCultivationExpenses) },
          { label: 'Cost Per Acre', value: formatINR(result.costPerAcre) },
          { label: 'Expected Crop Income', value: formatINR(result.expectedCropIncome) },
          {
            label: result.isProfit ? 'Estimated Profit' : 'Estimated Loss',
            value: `${result.isProfit ? '+' : '-'}${formatINR(Math.abs(result.estimatedProfitOrLoss))}`,
          },
        ],
        rawData: { cropName, season, landArea, expectedIncome, fields },
      }
    : undefined;

  return (
    <CalculatorShell
      calculatorId="crop-expenses"
      onReset={handleReset}
      onFillSample={handleSample}
      canSave={Boolean(result)}
      saveData={saveData}
      steps={result?.steps}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Inputs */}
        <div className="lg:col-span-7 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-4">
          <h2 className="text-base font-bold text-gray-900 dark:text-white">
            Crop & Cultivation Expense Categories
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField
              id="ce-crop"
              label="Crop Name"
              type="text"
              value={cropName}
              onChange={setCropName}
              placeholder="e.g., Paddy"
              error={errors.cropName}
              required
            />
            <FormField
              id="ce-area"
              label="Land Area"
              value={landArea}
              onChange={setLandArea}
              suffix="Acres"
              placeholder="e.g., 2"
              error={errors.landArea}
              required
            />
            <FormField
              id="ce-season"
              label="Season (Optional)"
              type="text"
              value={season}
              onChange={setSeason}
              placeholder="e.g., Samba / Kharif"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            {CROP_EXPENSE_FIELDS.map((f) => (
              <FormField
                key={f.key}
                id={`ce-${f.key}`}
                label={f.label}
                value={fields[f.key]}
                onChange={(val) => handleFieldChange(f.key, val)}
                prefix="₹"
                placeholder="0"
                error={errors[f.key]}
              />
            ))}
          </div>

          <div className="pt-2 border-t border-gray-100 dark:border-gray-800">
            <FormField
              id="ce-income"
              label="Expected Crop Selling Income"
              value={expectedIncome}
              onChange={setExpectedIncome}
              prefix="₹"
              placeholder="e.g., 95000"
              hint="Total money expected from selling the harvest"
              error={errors.expectedIncome}
            />
          </div>
        </div>

        {/* Right Results + Crop-Wise Records */}
        <div className="lg:col-span-5 space-y-4">
          {!result ? (
            <EmptyResultState message="Enter valid crop name, land area, and expenses to see cost per acre and profit." />
          ) : (
            <>
              <HeroResult
                label={result.isProfit ? 'Estimated Net Profit' : 'Estimated Net Loss'}
                value={`${result.isProfit ? '+' : '-'}${formatINR(Math.abs(result.estimatedProfitOrLoss))}`}
                subtitle={`Return on Expense: ${formatNumber(result.roiPercent, 1)}% • Area: ${landArea} Acres`}
                variant={result.isProfit ? 'green' : 'red'}
              />

              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <ResultStat
                    label="Total Cultivation Cost"
                    value={formatINR(result.totalCultivationExpenses)}
                    highlight="yellow"
                  />
                  <ResultStat
                    label="Cost Per Acre"
                    value={formatINR(result.costPerAcre)}
                  />
                  <ResultStat
                    label="Expected Crop Income"
                    value={formatINR(result.expectedCropIncome)}
                    highlight="green"
                  />
                  <ResultStat
                    label={result.isProfit ? 'Profit Per Acre' : 'Loss Per Acre'}
                    value={formatINR(
                      Math.abs(result.estimatedProfitOrLoss) / parseNum(landArea)
                    )}
                    highlight={result.isProfit ? 'green' : 'red'}
                  />
                </div>

                <button
                  type="button"
                  onClick={handleSaveCropRecord}
                  className="no-print w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-sm font-semibold transition-colors"
                >
                  <BookmarkPlus className="w-4 h-4" />
                  <span>Save to Crop Expense Records</span>
                </button>
              </div>
            </>
          )}

          {/* Saved Crop-Wise Records */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 space-y-3">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white">
              Saved Crop-Wise Records ({cropExpenses.length})
            </h3>
            {cropExpenses.length === 0 ? (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Save a crop record above to compare cultivation costs across seasons.
              </p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {cropExpenses.map((rec) => (
                  <div
                    key={rec.id}
                    className="flex items-center justify-between gap-2 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                        {rec.cropName} ({rec.landAreaAcres} Ac)
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Cost: {formatINR(rec.totalExpense)} • {formatDateDisplay(rec.date)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-xs font-extrabold px-2 py-1 rounded-lg ${
                          rec.netProfitOrLoss >= 0
                            ? 'bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                        }`}
                      >
                        {rec.netProfitOrLoss >= 0 ? '+' : '-'}
                        {formatINR(Math.abs(rec.netProfitOrLoss))}
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteCropExpenseRecord(rec.id)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-600"
                        aria-label="Delete crop record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </CalculatorShell>
  );
};
