import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Ruler, Satellite, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LandUnit, LatLngPoint } from '../../types/calculator';
import {
  computeGeodesicPolygonAreaSqMeters,
  convertLandArea,
  LAND_UNITS,
  sumLandMeasurements,
} from '../../utils/calculations';
import { formatNumber, roundTo } from '../../utils/format';
import { createId } from '../../utils/storage';
import { parseNum, validatePositive } from '../../utils/validation';
import { CalculatorShell } from '../ui/CalculatorShell';
import { FormField } from '../ui/FormField';
import { EmptyResultState, HeroResult } from '../ui/ResultCard';
import { GoogleMapsLandMeasure } from './GoogleMapsLandMeasure';

interface LandParcel {
  id: string;
  label: string;
  value: string;
  unit: LandUnit;
}

export const LandMeasurementCalculator: React.FC = () => {
  const { settings, pendingRestore, clearPendingRestore, showToast } = useApp();

  const [mode, setMode] = useState<'converter' | 'satellite'>('converter');
  const [mapPoints, setMapPoints] = useState<LatLngPoint[]>([]);

  const [areaValue, setAreaValue] = useState('1.5');
  const [fromUnit, setFromUnit] = useState<LandUnit>(settings.defaultLandUnit || 'acre');
  const [parcels, setParcels] = useState<LandParcel[]>([
    { id: 'p1', label: 'Plot 1 (East)', value: '1', unit: 'acre' },
    { id: 'p2', label: 'Plot 2 (South)', value: '45', unit: 'cent' },
  ]);
  const [newPlotLabel, setNewPlotLabel] = useState('');
  const [newPlotValue, setNewPlotValue] = useState('');
  const [newPlotUnit, setNewPlotUnit] = useState<LandUnit>('cent');
  const [parcelError, setParcelError] = useState<string | null>(null);

  useEffect(() => {
    if (
      pendingRestore &&
      pendingRestore.calculatorId === 'land-measurement' &&
      pendingRestore.rawData
    ) {
      const r = pendingRestore.rawData;
      if (r.mode === 'converter' || r.mode === 'satellite') setMode(r.mode);
      if (Array.isArray(r.mapPoints)) setMapPoints(r.mapPoints as LatLngPoint[]);
      if (r.areaValue !== undefined) setAreaValue(String(r.areaValue));
      if (r.fromUnit) setFromUnit(r.fromUnit as LandUnit);
      if (Array.isArray(r.parcels)) setParcels(r.parcels as LandParcel[]);
      clearPendingRestore();
    }
  }, [pendingRestore, clearPendingRestore]);

  const inputError = useMemo(
    () => validatePositive(areaValue, 'Land measurement', true),
    [areaValue]
  );

  const converted = useMemo(() => {
    if (inputError) return null;
    return convertLandArea(parseNum(areaValue), fromUnit);
  }, [inputError, areaValue, fromUnit]);

  const totalParcelsResult = useMemo(() => {
    const validParcels = parcels
      .map((p) => ({ value: parseNum(p.value), unit: p.unit }))
      .filter((p) => Number.isFinite(p.value) && p.value >= 0);
    if (validParcels.length === 0) return null;
    return sumLandMeasurements(validParcels);
  }, [parcels]);

  const handleAddParcel = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validatePositive(newPlotValue, 'Plot area', false);
    if (err) {
      setParcelError(err);
      return;
    }
    setParcelError(null);
    setParcels((prev) => [
      ...prev,
      {
        id: createId('plot'),
        label: newPlotLabel.trim() || `Plot ${prev.length + 1}`,
        value: newPlotValue,
        unit: newPlotUnit,
      },
    ]);
    setNewPlotLabel('');
    setNewPlotValue('');
  };

  const handleRemoveParcel = (id: string) => {
    setParcels((prev) => prev.filter((p) => p.id !== id));
  };

  const handleReset = () => {
    setAreaValue('');
    setFromUnit(settings.defaultLandUnit || 'acre');
    setParcels([]);
    setMapPoints([]);
    setNewPlotLabel('');
    setNewPlotValue('');
    setParcelError(null);
  };

  const handleAddSatellitePlot = (label: string, acresValue: number) => {
    setParcels((prev) => [
      ...prev,
      {
        id: createId('plot'),
        label,
        value: String(roundTo(acresValue, 4)),
        unit: 'acre',
      },
    ]);
    setMode('converter');
    showToast(`Added "${label}" (${formatNumber(acresValue, 3)} Acres) to Plot List`);
  };

  const handleUseSatelliteInConverter = (acresValue: number) => {
    setAreaValue(String(roundTo(acresValue, 4)));
    setFromUnit('acre');
    setMode('converter');
    showToast('Loaded measured area into Unit Converter');
  };

  const handleSample = () => {
    setAreaValue('2.25');
    setFromUnit('acre');
    setParcels([
      { id: createId('plot'), label: 'Wetland (Nanjai)', value: '1.25', unit: 'acre' },
      { id: createId('plot'), label: 'Dryland (Punjai)', value: '65', unit: 'cent' },
      { id: createId('plot'), label: 'Corner Plot', value: '120', unit: 'kuzhi' },
    ]);
  };

  const satelliteConverted = useMemo(() => {
    if (mapPoints.length < 3) return null;
    const sqM = computeGeodesicPolygonAreaSqMeters(mapPoints);
    return convertLandArea(sqM, 'sqm');
  }, [mapPoints]);

  const selectedUnitInfo = LAND_UNITS.find((u) => u.id === fromUnit)!;

  const saveData =
    mode === 'satellite' && satelliteConverted
      ? {
          defaultTitle: `Satellite Map Measurement (${formatNumber(satelliteConverted.acre, 3)} Acres)`,
          primaryLabel: 'Measured Land Area',
          primaryValue: `${formatNumber(satelliteConverted.acre, 3)} Acres (${formatNumber(satelliteConverted.cent, 2)} Cents)`,
          inputsSummary: [
            { label: 'Measurement Mode', value: 'Google Maps Satellite Boundary' },
            { label: 'Boundary Corners', value: `${mapPoints.length} GPS pins` },
          ],
          resultsSummary: [
            { label: 'Acres', value: formatNumber(satelliteConverted.acre, 4) },
            { label: 'Cents', value: formatNumber(satelliteConverted.cent, 2) },
            { label: 'Hectares', value: formatNumber(satelliteConverted.hectare, 4) },
            { label: 'Square Feet', value: formatNumber(satelliteConverted.sqft, 1) },
            { label: 'Kuzhi (TN)', value: formatNumber(satelliteConverted.kuzhi, 2) },
          ],
          rawData: { mode, mapPoints, areaValue, fromUnit, parcels },
        }
      : converted
        ? {
            defaultTitle: `${areaValue} ${selectedUnitInfo.shortLabel} Conversion`,
            primaryLabel: 'Acres / Cents',
            primaryValue: `${formatNumber(converted.acre, 3)} Ac (${formatNumber(converted.cent, 2)} Cents)`,
            inputsSummary: [
              { label: 'Input Value', value: `${areaValue} ${selectedUnitInfo.name}` },
              ...(parcels.length > 0
                ? [{ label: 'Combined Plots', value: `${parcels.length} land plots` }]
                : []),
            ],
            resultsSummary: [
              { label: 'Acres', value: formatNumber(converted.acre, 4) },
              { label: 'Cents', value: formatNumber(converted.cent, 2) },
              { label: 'Hectares', value: formatNumber(converted.hectare, 4) },
              { label: 'Square Feet', value: formatNumber(converted.sqft, 2) },
              { label: 'Kuzhi (TN)', value: formatNumber(converted.kuzhi, 2) },
              ...(totalParcelsResult
                ? [
                    {
                      label: 'Total Combined Area',
                      value: `${formatNumber(totalParcelsResult.converted.acre, 3)} Acres (${formatNumber(totalParcelsResult.converted.cent, 2)} Cents)`,
                    },
                  ]
                : []),
            ],
            rawData: { mode, mapPoints, areaValue, fromUnit, parcels },
          }
        : undefined;

  return (
    <CalculatorShell
      calculatorId="land-measurement"
      onReset={handleReset}
      onFillSample={handleSample}
      canSave={Boolean(saveData)}
      saveData={saveData}
    >
      {/* Mode Switcher: Unit Converter vs Google Maps Satellite */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-2 flex flex-col sm:flex-row gap-2">
        <button
          type="button"
          onClick={() => setMode('converter')}
          className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-bold transition-all ${
            mode === 'converter'
              ? 'bg-[#15803D] text-white shadow-xs'
              : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
          }`}
        >
          <Ruler className="w-4 h-4" />
          <span>Unit Converter & Multi-Plot Adder</span>
        </button>
        <button
          type="button"
          onClick={() => setMode('satellite')}
          className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-bold transition-all ${
            mode === 'satellite'
              ? 'bg-[#15803D] text-white shadow-xs'
              : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
          }`}
        >
          <Satellite className="w-4 h-4" />
          <span>Satellite Map Measure</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#EAB308] text-gray-950 font-extrabold">
            Live Map
          </span>
        </button>
      </div>

      {mode === 'satellite' ? (
        <GoogleMapsLandMeasure
          points={mapPoints}
          onPointsChange={setMapPoints}
          onAddPlotToList={handleAddSatellitePlot}
          onUseInConverter={handleUseSatelliteInConverter}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Instant Unit Converter */}
        <div className="lg:col-span-6 space-y-5">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-4">
            <h2 className="text-base font-bold text-gray-900 dark:text-white">
              Instant Land Unit Converter
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                id="land-value"
                label="Land Area Value"
                value={areaValue}
                onChange={setAreaValue}
                placeholder="e.g., 1.5"
                hint="Enter area in your known unit"
                error={inputError}
                required
              />

              <div className="space-y-1.5">
                <label
                  htmlFor="land-unit"
                  className="block text-sm font-semibold text-gray-800 dark:text-gray-200"
                >
                  Select Unit
                </label>
                <select
                  id="land-unit"
                  value={fromUnit}
                  onChange={(e) => setFromUnit(e.target.value as LandUnit)}
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3.5 py-2.5 text-base font-medium text-gray-900 dark:text-white focus:outline-none focus:border-[#15803D]"
                >
                  {LAND_UNITS.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
                {selectedUnitInfo.note && (
                  <p className="text-xs text-[#15803D] dark:text-emerald-400">
                    {selectedUnitInfo.note}
                  </p>
                )}
              </div>
            </div>

            {!converted ? (
              <EmptyResultState message="Enter a valid land value to convert across all units." />
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
                {LAND_UNITS.map((unit) => {
                  const isSource = unit.id === fromUnit;
                  return (
                    <div
                      key={unit.id}
                      className={`rounded-xl border p-3 ${
                        isSource
                          ? 'bg-[#DCFCE7] border-[#15803D]/50 dark:bg-emerald-950/60 dark:border-emerald-700'
                          : 'bg-gray-50/90 border-gray-200/80 dark:bg-gray-800/60 dark:border-gray-700/80'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                          {unit.name}
                        </span>
                        {unit.isTamilNadu && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                            TN
                          </span>
                        )}
                      </div>
                      <p className="text-base sm:text-lg font-extrabold text-gray-900 dark:text-white mt-1 break-words">
                        {formatNumber(converted[unit.id], unit.id === 'sqft' ? 2 : 4)}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right: Multi-Plot Land Adder */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-4">
            <div>
              <h2 className="text-base font-bold text-gray-900 dark:text-white">
                Add Multiple Land Measurements
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Combine plots measured in different units (e.g., Acres + Cents + Kuzhi).
              </p>
            </div>

            <form onSubmit={handleAddParcel} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <input
                type="text"
                value={newPlotLabel}
                onChange={(e) => setNewPlotLabel(e.target.value)}
                placeholder="Plot name (optional)"
                className="sm:col-span-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-[#15803D]"
              />
              <input
                type="number"
                step="any"
                min="0"
                value={newPlotValue}
                onChange={(e) => setNewPlotValue(e.target.value)}
                placeholder="Area (e.g., 40)"
                className="sm:col-span-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-[#15803D]"
              />
              <select
                value={newPlotUnit}
                onChange={(e) => setNewPlotUnit(e.target.value as LandUnit)}
                className="sm:col-span-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-2.5 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-[#15803D]"
              >
                {LAND_UNITS.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.shortLabel}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="sm:col-span-2 inline-flex items-center justify-center gap-1 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-sm font-semibold py-2 px-3 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
            </form>

            {parcelError && (
              <p className="text-xs font-medium text-red-600 dark:text-red-400">
                {parcelError}
              </p>
            )}

            {parcels.length === 0 ? (
              <EmptyResultState
                title="No plots added"
                message="Add two or more land parcels above to compute your combined total land area."
              />
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {parcels.map((p) => {
                  const unitMeta = LAND_UNITS.find((u) => u.id === p.unit);
                  return (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800"
                    >
                      <div>
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">
                          {p.label}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {p.value} {unitMeta?.name}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveParcel(p.id)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-colors"
                        aria-label={`Remove ${p.label}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {totalParcelsResult && (
            <div className="space-y-3">
              <HeroResult
                label={`Total Land Area (${parcels.length} ${parcels.length === 1 ? 'Plot' : 'Plots'})`}
                value={`${formatNumber(totalParcelsResult.converted.acre, 3)} Acres`}
                subtitle={`${formatNumber(totalParcelsResult.converted.cent, 2)} Cents • ${formatNumber(totalParcelsResult.converted.hectare, 4)} Hectares`}
              />
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 grid grid-cols-3 gap-2.5 text-center">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Sq.Ft</p>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">
                    {formatNumber(totalParcelsResult.converted.sqft, 1)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Sq.m</p>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">
                    {formatNumber(totalParcelsResult.converted.sqm, 1)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Kuzhi (TN)</p>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">
                    {formatNumber(totalParcelsResult.converted.kuzhi, 1)}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      )}
    </CalculatorShell>
  );
};
