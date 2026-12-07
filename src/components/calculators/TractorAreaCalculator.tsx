import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { calculateTractorArea } from '../../utils/calculations';
import { formatHoursMinutes, formatNumber } from '../../utils/format';
import { parseNum, validateOptionalNonNegative, validatePositive } from '../../utils/validation';
import { CalculatorShell } from '../ui/CalculatorShell';
import { FormField } from '../ui/FormField';
import { EmptyResultState, HeroResult, ResultStat } from '../ui/ResultCard';

export const TractorAreaCalculator: React.FC = () => {
  const { pendingRestore, clearPendingRestore } = useApp();

  const [fieldLength, setFieldLength] = useState('330');
  const [fieldWidth, setFieldWidth] = useState('132');
  const [fieldUnit, setFieldUnit] = useState<'feet' | 'meters'>('feet');
  const [workingWidth, setWorkingWidth] = useState('6');
  const [implementUnit, setImplementUnit] = useState<'feet' | 'meters'>('feet');
  const [rounds, setRounds] = useState('15');
  const [workingSpeed, setWorkingSpeed] = useState('5');

  useEffect(() => {
    if (
      pendingRestore &&
      pendingRestore.calculatorId === 'tractor-area' &&
      pendingRestore.rawData
    ) {
      const r = pendingRestore.rawData;
      if (r.fieldLength !== undefined) setFieldLength(String(r.fieldLength));
      if (r.fieldWidth !== undefined) setFieldWidth(String(r.fieldWidth));
      if (r.fieldUnit === 'feet' || r.fieldUnit === 'meters') setFieldUnit(r.fieldUnit);
      if (r.workingWidth !== undefined) setWorkingWidth(String(r.workingWidth));
      if (r.implementUnit === 'feet' || r.implementUnit === 'meters') setImplementUnit(r.implementUnit);
      if (r.rounds !== undefined) setRounds(String(r.rounds));
      if (r.workingSpeed !== undefined) setWorkingSpeed(String(r.workingSpeed));
      clearPendingRestore();
    }
  }, [pendingRestore, clearPendingRestore]);

  const errors = useMemo(
    () => ({
      fieldLength: validatePositive(fieldLength, 'Field length', false),
      fieldWidth: validatePositive(fieldWidth, 'Field width', false),
      workingWidth: validatePositive(workingWidth, 'Tractor working width', false),
      rounds: validatePositive(rounds, 'Number of rounds', false),
      workingSpeed: validateOptionalNonNegative(workingSpeed, 'Working speed'),
    }),
    [fieldLength, fieldWidth, workingWidth, rounds, workingSpeed]
  );

  const hasError = Object.values(errors).some(Boolean);

  const result = useMemo(() => {
    if (hasError) return null;
    const speedNum = workingSpeed.trim() === '' ? 0 : parseNum(workingSpeed);
    return calculateTractorArea({
      fieldLength: parseNum(fieldLength),
      fieldWidth: parseNum(fieldWidth),
      fieldUnit,
      tractorWorkingWidth: parseNum(workingWidth),
      implementUnit,
      numberOfRounds: parseNum(rounds),
      workingSpeedKmH: speedNum > 0 ? speedNum : undefined,
    });
  }, [
    hasError,
    fieldLength,
    fieldWidth,
    fieldUnit,
    workingWidth,
    implementUnit,
    rounds,
    workingSpeed,
  ]);

  const handleReset = () => {
    setFieldLength('');
    setFieldWidth('');
    setWorkingWidth('');
    setRounds('');
    setWorkingSpeed('');
  };

  const handleSample = () => {
    setFieldLength('330');
    setFieldWidth('264');
    setFieldUnit('feet');
    setWorkingWidth('6');
    setImplementUnit('feet');
    setRounds('30');
    setWorkingSpeed('4.5');
  };

  const saveData = result
    ? {
        defaultTitle: `Tractor Area (${formatNumber(result.coverageArea.acres, 2)} Acres Covered)`,
        primaryLabel: 'Coverage Area',
        primaryValue: `${formatNumber(result.coverageArea.acres, 3)} Acres (${formatNumber(result.coverageArea.cents)} Cents)`,
        inputsSummary: [
          { label: 'Field Size', value: `${fieldLength} × ${fieldWidth} ${fieldUnit}` },
          { label: 'Implement Width', value: `${workingWidth} ${implementUnit}` },
          { label: 'Rounds Completed', value: `${rounds} rounds` },
          ...(workingSpeed.trim()
            ? [{ label: 'Working Speed', value: `${workingSpeed} km/h` }]
            : []),
        ],
        resultsSummary: [
          {
            label: 'Total Field Area',
            value: `${formatNumber(result.fieldArea.acres, 3)} Acres / ${formatNumber(result.fieldArea.cents)} Cents / ${formatNumber(result.fieldArea.sqFt)} Sq.Ft`,
          },
          {
            label: 'Coverage Area',
            value: `${formatNumber(result.coverageArea.acres, 3)} Acres / ${formatNumber(result.coverageArea.cents)} Cents / ${formatNumber(result.coverageArea.sqFt)} Sq.Ft`,
          },
          {
            label: 'Remaining Area',
            value: `${formatNumber(result.remainingArea.acres, 3)} Acres / ${formatNumber(result.remainingArea.cents)} Cents / ${formatNumber(result.remainingArea.sqFt)} Sq.Ft`,
          },
          ...(result.estimatedTimeHours !== null
            ? [
                {
                  label: 'Estimated Working Time',
                  value: formatHoursMinutes(result.estimatedTimeHours),
                },
              ]
            : []),
        ],
        rawData: {
          fieldLength,
          fieldWidth,
          fieldUnit,
          workingWidth,
          implementUnit,
          rounds,
          workingSpeed,
        },
      }
    : undefined;

  return (
    <CalculatorShell
      calculatorId="tractor-area"
      onReset={handleReset}
      onFillSample={handleSample}
      canSave={Boolean(result)}
      saveData={saveData}
      steps={result?.steps}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-gray-900 dark:text-white">
              Field & Implement Dimensions
            </h2>
            <div className="inline-flex rounded-lg bg-gray-100 dark:bg-gray-800 p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setFieldUnit('feet')}
                className={`px-2.5 py-1 rounded-md ${
                  fieldUnit === 'feet'
                    ? 'bg-white dark:bg-gray-700 text-[#15803D] dark:text-emerald-300 shadow-xs'
                    : 'text-gray-500'
                }`}
              >
                Feet
              </button>
              <button
                type="button"
                onClick={() => setFieldUnit('meters')}
                className={`px-2.5 py-1 rounded-md ${
                  fieldUnit === 'meters'
                    ? 'bg-white dark:bg-gray-700 text-[#15803D] dark:text-emerald-300 shadow-xs'
                    : 'text-gray-500'
                }`}
              >
                Meters
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              id="area-length"
              label="Field Length"
              value={fieldLength}
              onChange={setFieldLength}
              suffix={fieldUnit}
              placeholder="e.g., 330"
              hint="Length along tractor pass"
              error={errors.fieldLength}
              required
            />
            <FormField
              id="area-width"
              label="Field Width"
              value={fieldWidth}
              onChange={setFieldWidth}
              suffix={fieldUnit}
              placeholder="e.g., 132"
              hint="Width across field"
              error={errors.fieldWidth}
              required
            />
            <FormField
              id="area-impl-width"
              label="Tractor Working Width"
              value={workingWidth}
              onChange={setWorkingWidth}
              suffix={implementUnit}
              placeholder="e.g., 6"
              hint="Rotavator / cultivator width"
              error={errors.workingWidth}
              required
              rightElement={
                <div className="inline-flex rounded-lg bg-gray-100 dark:bg-gray-800 p-0.5 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setImplementUnit('feet')}
                    className={`px-2 py-0.5 rounded-md ${
                      implementUnit === 'feet'
                        ? 'bg-white dark:bg-gray-700 text-[#15803D] dark:text-emerald-300 shadow-xs'
                        : 'text-gray-500'
                    }`}
                  >
                    ft
                  </button>
                  <button
                    type="button"
                    onClick={() => setImplementUnit('meters')}
                    className={`px-2 py-0.5 rounded-md ${
                      implementUnit === 'meters'
                        ? 'bg-white dark:bg-gray-700 text-[#15803D] dark:text-emerald-300 shadow-xs'
                        : 'text-gray-500'
                    }`}
                  >
                    m
                  </button>
                </div>
              }
            />
            <FormField
              id="area-rounds"
              label="Number of Rounds"
              value={rounds}
              onChange={setRounds}
              suffix="rounds"
              placeholder="e.g., 15"
              hint="Passes completed along field length"
              error={errors.rounds}
              required
            />
          </div>

          <FormField
            id="area-speed"
            label="Working Speed (Optional)"
            value={workingSpeed}
            onChange={setWorkingSpeed}
            suffix="km / h"
            placeholder="e.g., 5"
            hint="Typical ploughing speed: 3.5 – 6 km/h"
            error={errors.workingSpeed}
          />
        </div>

        <div className="lg:col-span-6 space-y-4">
          {!result ? (
            <EmptyResultState message="Enter field dimensions, implement width, and rounds to view area coverage." />
          ) : (
            <>
              <HeroResult
                label={`Coverage Progress (${formatNumber(result.coveragePercent, 1)}%)`}
                value={`${formatNumber(result.coverageArea.acres, 3)} Acres`}
                subtitle={`${formatNumber(result.coverageArea.cents)} Cents • ${formatNumber(result.coverageArea.sqFt)} Sq.Ft covered`}
              />

              {/* Progress Bar */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 space-y-2">
                <div className="flex justify-between text-xs font-semibold text-gray-600 dark:text-gray-300">
                  <span>Covered: {formatNumber(result.coveragePercent, 1)}%</span>
                  <span>
                    Full field needs ~{formatNumber(result.estimatedRoundsNeeded, 1)} rounds
                  </span>
                </div>
                <div className="w-full h-3 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#15803D] transition-all duration-300"
                    style={{ width: `${Math.min(100, result.coveragePercent)}%` }}
                  />
                </div>
                {result.overlapSqFt > 0 && (
                  <p className="text-xs text-amber-700 dark:text-amber-400 font-medium">
                    Extra / double-pass area beyond single coverage:{' '}
                    {formatNumber(result.overlapSqFt)} Sq.Ft
                  </p>
                )}
              </div>

              {/* Detailed Table in Acres, Cents, Sq.Ft */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-800/70 text-xs uppercase text-gray-500 dark:text-gray-400">
                    <tr>
                      <th className="text-left px-4 py-2.5 font-semibold">Metric</th>
                      <th className="text-right px-3 py-2.5 font-semibold">Acres</th>
                      <th className="text-right px-3 py-2.5 font-semibold">Cents</th>
                      <th className="text-right px-4 py-2.5 font-semibold">Sq.Ft</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    <tr>
                      <td className="px-4 py-3 font-semibold text-gray-900 dark:text-white">
                        Total Field Area
                      </td>
                      <td className="px-3 py-3 text-right font-medium">
                        {formatNumber(result.fieldArea.acres, 3)}
                      </td>
                      <td className="px-3 py-3 text-right font-medium">
                        {formatNumber(result.fieldArea.cents, 2)}
                      </td>
                      <td className="px-4 py-3 text-right font-medium">
                        {formatNumber(result.fieldArea.sqFt, 0)}
                      </td>
                    </tr>
                    <tr className="bg-[#DCFCE7]/40 dark:bg-emerald-950/20">
                      <td className="px-4 py-3 font-semibold text-[#14532D] dark:text-emerald-300">
                        Coverage Area
                      </td>
                      <td className="px-3 py-3 text-right font-bold text-[#14532D] dark:text-emerald-300">
                        {formatNumber(result.coverageArea.acres, 3)}
                      </td>
                      <td className="px-3 py-3 text-right font-bold text-[#14532D] dark:text-emerald-300">
                        {formatNumber(result.coverageArea.cents, 2)}
                      </td>
                      <td className="px-4 py-3 text-right font-bold text-[#14532D] dark:text-emerald-300">
                        {formatNumber(result.coverageArea.sqFt, 0)}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-semibold text-gray-700 dark:text-gray-300">
                        Remaining Area
                      </td>
                      <td className="px-3 py-3 text-right font-medium">
                        {formatNumber(result.remainingArea.acres, 3)}
                      </td>
                      <td className="px-3 py-3 text-right font-medium">
                        {formatNumber(result.remainingArea.cents, 2)}
                      </td>
                      <td className="px-4 py-3 text-right font-medium">
                        {formatNumber(result.remainingArea.sqFt, 0)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <ResultStat
                  label="Travel Distance"
                  value={`${formatNumber(result.totalDistanceKm, 2)} km`}
                />
                <ResultStat
                  label="Estimated Working Time"
                  value={
                    result.estimatedTimeHours !== null
                      ? formatHoursMinutes(result.estimatedTimeHours)
                      : 'Enter speed'
                  }
                  highlight={result.estimatedTimeHours !== null ? 'yellow' : 'neutral'}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </CalculatorShell>
  );
};
