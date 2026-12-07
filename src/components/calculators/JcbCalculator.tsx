import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { calculateJcbCost } from '../../utils/calculations';
import { formatINR, formatNumber } from '../../utils/format';
import { parseNum, validateOptionalNonNegative, validatePositive } from '../../utils/validation';
import { CalculatorShell } from '../ui/CalculatorShell';
import { FormField } from '../ui/FormField';
import { EmptyResultState, HeroResult, ResultStat } from '../ui/ResultCard';

export const JcbCalculator: React.FC = () => {
  const { pendingRestore, clearPendingRestore } = useApp();

  const [hourlyRate, setHourlyRate] = useState('1200');
  const [totalHours, setTotalHours] = useState('10');
  const [days, setDays] = useState('2');
  const [dieselExpenses, setDieselExpenses] = useState('0');
  const [operatorCharge, setOperatorCharge] = useState('500');
  const [operatorMode, setOperatorMode] = useState<'per_day' | 'total'>('per_day');
  const [additionalCharges, setAdditionalCharges] = useState('0');

  useEffect(() => {
    if (pendingRestore && pendingRestore.calculatorId === 'jcb' && pendingRestore.rawData) {
      const r = pendingRestore.rawData;
      if (r.hourlyRate !== undefined) setHourlyRate(String(r.hourlyRate));
      if (r.totalHours !== undefined) setTotalHours(String(r.totalHours));
      if (r.days !== undefined) setDays(String(r.days));
      if (r.dieselExpenses !== undefined) setDieselExpenses(String(r.dieselExpenses));
      if (r.operatorCharge !== undefined) setOperatorCharge(String(r.operatorCharge));
      if (r.operatorMode === 'per_day' || r.operatorMode === 'total') setOperatorMode(r.operatorMode);
      if (r.additionalCharges !== undefined) setAdditionalCharges(String(r.additionalCharges));
      clearPendingRestore();
    }
  }, [pendingRestore, clearPendingRestore]);

  const errors = useMemo(
    () => ({
      hourlyRate: validatePositive(hourlyRate, 'Hourly rental rate', true),
      totalHours: validatePositive(totalHours, 'Total working hours', false),
      days: validatePositive(days, 'Number of days', false),
      dieselExpenses: validateOptionalNonNegative(dieselExpenses, 'Diesel expenses'),
      operatorCharge: validateOptionalNonNegative(operatorCharge, 'Operator charges'),
      additionalCharges: validateOptionalNonNegative(additionalCharges, 'Additional charges'),
    }),
    [hourlyRate, totalHours, days, dieselExpenses, operatorCharge, additionalCharges]
  );

  const hasError = Object.values(errors).some(Boolean);

  const result = useMemo(() => {
    if (hasError) return null;
    return calculateJcbCost({
      hourlyRate: parseNum(hourlyRate),
      totalWorkingHours: parseNum(totalHours),
      days: parseNum(days),
      dieselExpenses: dieselExpenses.trim() === '' ? 0 : parseNum(dieselExpenses),
      operatorCharge: operatorCharge.trim() === '' ? 0 : parseNum(operatorCharge),
      operatorMode,
      additionalCharges: additionalCharges.trim() === '' ? 0 : parseNum(additionalCharges),
    });
  }, [
    hasError,
    hourlyRate,
    totalHours,
    days,
    dieselExpenses,
    operatorCharge,
    operatorMode,
    additionalCharges,
  ]);

  const handleReset = () => {
    setHourlyRate('');
    setTotalHours('');
    setDays('1');
    setDieselExpenses('0');
    setOperatorCharge('0');
    setOperatorMode('per_day');
    setAdditionalCharges('0');
  };

  const handleSample = () => {
    setHourlyRate('1300');
    setTotalHours('14.5');
    setDays('2');
    setDieselExpenses('2500');
    setOperatorCharge('600');
    setOperatorMode('per_day');
    setAdditionalCharges('500');
  };

  const saveData = result
    ? {
        defaultTitle: `JCB Earthwork (${totalHours} hrs / ${days} days)`,
        primaryLabel: 'Final JCB Cost',
        primaryValue: formatINR(result.finalJcbCost),
        inputsSummary: [
          { label: 'Hourly Rental Rate', value: `${formatINR(parseNum(hourlyRate))}/hr` },
          { label: 'Total Working Hours', value: `${totalHours} hrs (${days} days)` },
          { label: 'Diesel Expenses', value: formatINR(result.dieselCost) },
          { label: 'Operator Charges', value: formatINR(result.operatorCost) },
          { label: 'Additional Charges', value: formatINR(result.additionalExpenses) },
        ],
        resultsSummary: [
          { label: 'Rental Cost', value: formatINR(result.rentalCost) },
          { label: 'Total Working Cost', value: formatINR(result.totalWorkingCost) },
          { label: 'Additional Expenses', value: formatINR(result.additionalExpenses) },
          { label: 'Final JCB Cost', value: formatINR(result.finalJcbCost) },
        ],
        rawData: {
          hourlyRate,
          totalHours,
          days,
          dieselExpenses,
          operatorCharge,
          operatorMode,
          additionalCharges,
        },
      }
    : undefined;

  return (
    <CalculatorShell
      calculatorId="jcb"
      onReset={handleReset}
      onFillSample={handleSample}
      canSave={Boolean(result)}
      saveData={saveData}
      steps={result?.steps}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-4">
          <h2 className="text-base font-bold text-gray-900 dark:text-white">
            JCB Earthwork Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              id="jcb-rate"
              label="Hourly Rental Rate"
              value={hourlyRate}
              onChange={setHourlyRate}
              prefix="₹"
              suffix="/ hr"
              placeholder="e.g., 1200"
              hint="Typical JCB rate: ₹1,100 – ₹1,500/hr"
              error={errors.hourlyRate}
              required
            />
            <FormField
              id="jcb-hours"
              label="Total Working Hours"
              value={totalHours}
              onChange={setTotalHours}
              suffix="hrs"
              placeholder="e.g., 10.5"
              hint="Total meter hours worked"
              error={errors.totalHours}
              required
            />
            <FormField
              id="jcb-days"
              label="Number of Days"
              value={days}
              onChange={setDays}
              suffix="days"
              placeholder="e.g., 2"
              hint="Used for operator daily bata & daily average"
              error={errors.days}
              required
            />
            <FormField
              id="jcb-diesel"
              label="Diesel Expenses"
              value={dieselExpenses}
              onChange={setDieselExpenses}
              prefix="₹"
              placeholder="e.g., 2500"
              hint="Enter 0 if fuel is included in hourly rate"
              error={errors.dieselExpenses}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              id="jcb-operator"
              label="Operator Charges"
              value={operatorCharge}
              onChange={setOperatorCharge}
              prefix="₹"
              suffix={operatorMode === 'per_day' ? '/ day' : 'total'}
              placeholder="e.g., 500"
              hint="Operator bata or daily fee"
              error={errors.operatorCharge}
              rightElement={
                <div className="inline-flex rounded-lg bg-gray-100 dark:bg-gray-800 p-0.5 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setOperatorMode('per_day')}
                    className={`px-2 py-0.5 rounded-md ${
                      operatorMode === 'per_day'
                        ? 'bg-white dark:bg-gray-700 text-[#15803D] dark:text-emerald-300 shadow-xs'
                        : 'text-gray-500'
                    }`}
                  >
                    Per Day
                  </button>
                  <button
                    type="button"
                    onClick={() => setOperatorMode('total')}
                    className={`px-2 py-0.5 rounded-md ${
                      operatorMode === 'total'
                        ? 'bg-white dark:bg-gray-700 text-[#15803D] dark:text-emerald-300 shadow-xs'
                        : 'text-gray-500'
                    }`}
                  >
                    Total
                  </button>
                </div>
              }
            />

            <FormField
              id="jcb-extra"
              label="Additional Charges"
              value={additionalCharges}
              onChange={setAdditionalCharges}
              prefix="₹"
              placeholder="e.g., 400"
              hint="Transport, breaker bit, or site charges"
              error={errors.additionalCharges}
            />
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          {!result ? (
            <EmptyResultState message="Enter JCB hourly rate, working hours, and days to calculate expenses." />
          ) : (
            <>
              <HeroResult
                label="Final JCB Cost"
                value={formatINR(result.finalJcbCost)}
                subtitle={`Avg ${formatNumber(result.averageHoursPerDay)} hrs/day across ${days} days`}
              />

              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 grid grid-cols-2 gap-3">
                <ResultStat
                  label="Total Working Cost"
                  value={formatINR(result.totalWorkingCost)}
                  subtext="Rental + Diesel + Operator"
                  highlight="green"
                />
                <ResultStat
                  label="Rental Cost"
                  value={formatINR(result.rentalCost)}
                  subtext={`${totalHours} hrs`}
                />
                <ResultStat
                  label="Additional Expenses"
                  value={formatINR(result.additionalExpenses)}
                  highlight="yellow"
                />
                <ResultStat
                  label="Operator + Diesel"
                  value={formatINR(result.operatorCost + result.dieselCost)}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </CalculatorShell>
  );
};
