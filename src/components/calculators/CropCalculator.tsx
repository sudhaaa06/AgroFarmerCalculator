import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { calculateCropProduction, CROP_PRESETS } from '../../utils/calculations';
import { formatINR, formatNumber } from '../../utils/format';
import { parseNum, validatePositive } from '../../utils/validation';
import { CalculatorShell } from '../ui/CalculatorShell';
import { FormField } from '../ui/FormField';
import { EmptyResultState, HeroResult, ResultStat } from '../ui/ResultCard';

const YIELD_UNITS = ['Quintal', 'Kg', 'Ton', 'Nuts', 'Bunches', 'Bags', 'Custom'];

export const CropCalculator: React.FC = () => {
  const { pendingRestore, clearPendingRestore } = useApp();

  const [selectedCrop, setSelectedCrop] = useState('Paddy');
  const [customCropName, setCustomCropName] = useState('');
  const [landArea, setLandArea] = useState('3');
  const [seedsQuantity, setSeedsQuantity] = useState('75');
  const [seedsUnit, setSeedsUnit] = useState('kg');
  const [expectedYieldPerAcre, setExpectedYieldPerAcre] = useState('24');
  const [yieldUnitSelect, setYieldUnitSelect] = useState('Quintal');
  const [customYieldUnit, setCustomYieldUnit] = useState('');
  const [marketPrice, setMarketPrice] = useState('2300');

  useEffect(() => {
    if (pendingRestore && pendingRestore.calculatorId === 'crop' && pendingRestore.rawData) {
      const r = pendingRestore.rawData;
      if (r.selectedCrop !== undefined) setSelectedCrop(String(r.selectedCrop));
      if (r.customCropName !== undefined) setCustomCropName(String(r.customCropName));
      if (r.landArea !== undefined) setLandArea(String(r.landArea));
      if (r.seedsQuantity !== undefined) setSeedsQuantity(String(r.seedsQuantity));
      if (r.seedsUnit !== undefined) setSeedsUnit(String(r.seedsUnit));
      if (r.expectedYieldPerAcre !== undefined)
        setExpectedYieldPerAcre(String(r.expectedYieldPerAcre));
      if (r.yieldUnitSelect !== undefined) setYieldUnitSelect(String(r.yieldUnitSelect));
      if (r.customYieldUnit !== undefined) setCustomYieldUnit(String(r.customYieldUnit));
      if (r.marketPrice !== undefined) setMarketPrice(String(r.marketPrice));
      clearPendingRestore();
    }
  }, [pendingRestore, clearPendingRestore]);

  const cropName =
    selectedCrop === 'Custom'
      ? customCropName.trim() || 'Custom Crop'
      : selectedCrop;
  const yieldUnit =
    yieldUnitSelect === 'Custom'
      ? customYieldUnit.trim() || 'Units'
      : yieldUnitSelect;

  const handleSelectCrop = (name: string) => {
    setSelectedCrop(name);
    const preset = CROP_PRESETS.find((p) => p.name === name);
    if (preset) {
      setYieldUnitSelect(preset.defaultUnit);
      setExpectedYieldPerAcre(String(preset.sampleYieldPerAcre));
      setMarketPrice(String(preset.samplePricePerUnit));
      const acres = parseNum(landArea);
      if (Number.isFinite(acres) && acres > 0) {
        setSeedsQuantity(String(Number((acres * preset.sampleSeedsPerAcreKg).toFixed(2))));
      }
    }
  };

  const errors = useMemo(
    () => ({
      customCrop:
        selectedCrop === 'Custom' && customCropName.trim() === ''
          ? 'Please enter a custom crop name.'
          : null,
      landArea: validatePositive(landArea, 'Land area', false),
      seedsQuantity: validatePositive(seedsQuantity, 'Seeds quantity', true),
      expectedYieldPerAcre: validatePositive(
        expectedYieldPerAcre,
        'Expected yield per acre',
        false
      ),
      marketPrice: validatePositive(marketPrice, 'Market price per unit', true),
      customYieldUnit:
        yieldUnitSelect === 'Custom' && customYieldUnit.trim() === ''
          ? 'Please enter a unit name.'
          : null,
    }),
    [
      selectedCrop,
      customCropName,
      landArea,
      seedsQuantity,
      expectedYieldPerAcre,
      marketPrice,
      yieldUnitSelect,
      customYieldUnit,
    ]
  );

  const hasError = Object.values(errors).some(Boolean);

  const result = useMemo(() => {
    if (hasError) return null;
    return calculateCropProduction({
      cropName,
      landAreaAcres: parseNum(landArea),
      seedsQuantity: parseNum(seedsQuantity),
      seedsUnit,
      expectedYieldPerAcre: parseNum(expectedYieldPerAcre),
      yieldUnit,
      marketPricePerUnit: parseNum(marketPrice),
    });
  }, [
    hasError,
    cropName,
    landArea,
    seedsQuantity,
    seedsUnit,
    expectedYieldPerAcre,
    yieldUnit,
    marketPrice,
  ]);

  const handleReset = () => {
    setSelectedCrop('Paddy');
    setCustomCropName('');
    setLandArea('');
    setSeedsQuantity('0');
    setExpectedYieldPerAcre('');
    setMarketPrice('');
  };

  const handleSample = () => {
    setSelectedCrop('Groundnut');
    setLandArea('2.5');
    setSeedsQuantity('112.5');
    setSeedsUnit('kg');
    setYieldUnitSelect('Quintal');
    setExpectedYieldPerAcre('12');
    setMarketPrice('6400');
  };

  const saveData = result
    ? {
        defaultTitle: `${cropName} (${landArea} Acres)`,
        primaryLabel: 'Estimated Gross Income',
        primaryValue: formatINR(result.estimatedGrossIncome),
        inputsSummary: [
          { label: 'Crop', value: cropName },
          { label: 'Land Area', value: `${landArea} Acres` },
          { label: 'Seeds Quantity', value: `${seedsQuantity} ${seedsUnit}` },
          { label: 'Expected Yield/Acre', value: `${expectedYieldPerAcre} ${yieldUnit}` },
          { label: 'Market Price', value: `${formatINR(parseNum(marketPrice))} / ${yieldUnit}` },
        ],
        resultsSummary: [
          {
            label: 'Total Estimated Production',
            value: `${formatNumber(result.totalEstimatedProduction)} ${yieldUnit}`,
          },
          {
            label: 'Production per Acre',
            value: `${formatNumber(result.productionPerAcre)} ${yieldUnit}`,
          },
          {
            label: 'Expected Selling Amount',
            value: formatINR(result.expectedSellingAmount),
          },
          {
            label: 'Estimated Gross Income',
            value: formatINR(result.estimatedGrossIncome),
          },
        ],
        rawData: {
          selectedCrop,
          customCropName,
          landArea,
          seedsQuantity,
          seedsUnit,
          expectedYieldPerAcre,
          yieldUnitSelect,
          customYieldUnit,
          marketPrice,
        },
      }
    : undefined;

  return (
    <CalculatorShell
      calculatorId="crop"
      onReset={handleReset}
      onFillSample={handleSample}
      canSave={Boolean(result)}
      saveData={saveData}
      steps={result?.steps}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-4">
          <h2 className="text-base font-bold text-gray-900 dark:text-white">
            Select Crop & Production Inputs
          </h2>

          {/* Crop Preset Chips */}
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-gray-800 dark:text-gray-200">
              Crop Name
            </label>
            <div className="flex flex-wrap gap-2">
              {[...CROP_PRESETS.map((c) => c.name), 'Custom'].map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => handleSelectCrop(name)}
                  className={`px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    selectedCrop === name
                      ? 'bg-[#15803D] text-white shadow-xs'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-[#DCFCE7] hover:text-[#14532D]'
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          {selectedCrop === 'Custom' && (
            <FormField
              id="custom-crop-name"
              label="Custom Crop Name"
              type="text"
              value={customCropName}
              onChange={setCustomCropName}
              placeholder="e.g., Turmeric, Tomato, Millets"
              error={errors.customCrop}
              required
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              id="crop-area"
              label="Land Area"
              value={landArea}
              onChange={setLandArea}
              suffix="Acres"
              placeholder="e.g., 3"
              hint="Cultivated area in Acres"
              error={errors.landArea}
              required
            />
            <FormField
              id="crop-seeds"
              label="Seeds Quantity"
              value={seedsQuantity}
              onChange={setSeedsQuantity}
              placeholder="e.g., 75"
              hint="Total seeds/seedlings used"
              error={errors.seedsQuantity}
              rightElement={
                <select
                  value={seedsUnit}
                  onChange={(e) => setSeedsUnit(e.target.value)}
                  className="text-xs font-semibold bg-gray-100 dark:bg-gray-800 rounded-lg px-2 py-0.5 text-gray-700 dark:text-gray-200"
                >
                  <option value="kg">kg</option>
                  <option value="grams">grams</option>
                  <option value="bags">bags</option>
                  <option value="seedlings">seedlings</option>
                </select>
              }
            />

            <FormField
              id="crop-yield"
              label="Expected Yield per Acre"
              value={expectedYieldPerAcre}
              onChange={setExpectedYieldPerAcre}
              suffix={`${yieldUnit}/Ac`}
              placeholder="e.g., 24"
              error={errors.expectedYieldPerAcre}
              required
              rightElement={
                <select
                  value={yieldUnitSelect}
                  onChange={(e) => setYieldUnitSelect(e.target.value)}
                  aria-label="Yield unit"
                  className="text-xs font-semibold bg-gray-100 dark:bg-gray-800 rounded-lg px-2 py-0.5 text-gray-700 dark:text-gray-200"
                >
                  {YIELD_UNITS.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              }
            />

            <FormField
              id="crop-price"
              label={`Market Price (per ${yieldUnit})`}
              value={marketPrice}
              onChange={setMarketPrice}
              prefix="₹"
              suffix={`/ ${yieldUnit}`}
              placeholder="e.g., 2300"
              hint="Expected mandi / selling price"
              error={errors.marketPrice}
              required
            />
          </div>

          {yieldUnitSelect === 'Custom' && (
            <FormField
              id="custom-yield-unit"
              label="Custom Yield Unit"
              type="text"
              value={customYieldUnit}
              onChange={setCustomYieldUnit}
              placeholder="e.g., Crates, Boxes, Dozens"
              error={errors.customYieldUnit}
              required
            />
          )}
        </div>

        <div className="lg:col-span-5 space-y-4">
          {!result ? (
            <EmptyResultState message="Enter valid land area, expected yield, and market price to estimate your crop income." />
          ) : (
            <>
              <HeroResult
                label={`Estimated Gross Income (${cropName})`}
                value={formatINR(result.estimatedGrossIncome)}
                subtitle={`${formatNumber(result.totalEstimatedProduction)} ${yieldUnit} from ${landArea} Acres`}
              />

              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 grid grid-cols-2 gap-3">
                <ResultStat
                  label="Total Production"
                  value={`${formatNumber(result.totalEstimatedProduction)} ${yieldUnit}`}
                  highlight="green"
                />
                <ResultStat
                  label="Expected Selling Amount"
                  value={formatINR(result.expectedSellingAmount)}
                  highlight="yellow"
                />
                <ResultStat
                  label="Production Per Acre"
                  value={`${formatNumber(result.productionPerAcre)} ${yieldUnit}`}
                />
                <ResultStat
                  label="Income Per Acre"
                  value={formatINR(result.incomePerAcre)}
                  subtext={`Seeds: ${formatNumber(result.seedsPerAcre)} ${seedsUnit}/ac`}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </CalculatorShell>
  );
};
