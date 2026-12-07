import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { calculateInterest, CompoundingFrequency } from '../../utils/calculations';
import { formatINR, formatNumber } from '../../utils/format';
import { parseNum, validatePositive } from '../../utils/validation';
import { CalculatorShell } from '../ui/CalculatorShell';
import { FormField } from '../ui/FormField';
import { EmptyResultState, HeroResult, ResultStat } from '../ui/ResultCard';

export const InterestCalculator: React.FC = () => {
  const { pendingRestore, clearPendingRestore } = useApp();

  const [interestType, setInterestType] = useState<'simple' | 'compound'>('simple');
  const [principal, setPrincipal] = useState('50000');
  const [rate, setRate] = useState('9');
  const [timePeriod, setTimePeriod] = useState('12');
  const [timeUnit, setTimeUnit] = useState<'months' | 'years'>('months');
  const [compoundingFreq, setCompoundingFreq] =
    useState<CompoundingFrequency>('yearly');

  useEffect(() => {
    if (pendingRestore && pendingRestore.calculatorId === 'interest' && pendingRestore.rawData) {
      const r = pendingRestore.rawData;
      if (r.interestType === 'simple' || r.interestType === 'compound') {
        setInterestType(r.interestType);
      }
      if (r.principal !== undefined) setPrincipal(String(r.principal));
      if (r.rate !== undefined) setRate(String(r.rate));
      if (r.timePeriod !== undefined) setTimePeriod(String(r.timePeriod));
      if (r.timeUnit === 'months' || r.timeUnit === 'years') setTimeUnit(r.timeUnit);
      if (r.compoundingFreq) setCompoundingFreq(r.compoundingFreq as CompoundingFrequency);
      clearPendingRestore();
    }
  }, [pendingRestore, clearPendingRestore]);

  const errors = useMemo(
    () => ({
      principal: validatePositive(principal, 'Principal amount', false),
      rate: validatePositive(rate, 'Interest rate', true),
      timePeriod: validatePositive(timePeriod, 'Time period', false),
    }),
    [principal, rate, timePeriod]
  );

  const hasError = Object.values(errors).some(Boolean);

  const result = useMemo(() => {
    if (hasError) return null;
    return calculateInterest({
      principal: parseNum(principal),
      annualRatePercent: parseNum(rate),
      timePeriod: parseNum(timePeriod),
      timeUnit,
      interestType,
      compoundingFrequency: compoundingFreq,
    });
  }, [hasError, principal, rate, timePeriod, timeUnit, interestType, compoundingFreq]);

  const handleReset = () => {
    setPrincipal('');
    setRate('');
    setTimePeriod('');
  };

  const handleSample = () => {
    setInterestType('compound');
    setPrincipal('100000');
    setRate('12');
    setTimePeriod('2');
    setTimeUnit('years');
    setCompoundingFreq('yearly');
  };

  const saveData = result
    ? {
        defaultTitle: `${interestType === 'simple' ? 'Simple' : 'Compound'} Interest (${formatINR(result.principal)})`,
        primaryLabel: 'Total Payable Amount',
        primaryValue: formatINR(result.totalPayableAmount),
        inputsSummary: [
          { label: 'Mode', value: interestType === 'simple' ? 'Simple Interest' : 'Compound Interest' },
          { label: 'Principal', value: formatINR(result.principal) },
          { label: 'Interest Rate', value: `${rate}% per annum` },
          { label: 'Time Period', value: `${timePeriod} ${timeUnit}` },
        ],
        resultsSummary: [
          { label: 'Principal Amount', value: formatINR(result.principal) },
          { label: 'Interest Amount', value: formatINR(result.interestAmount) },
          { label: 'Total Payable Amount', value: formatINR(result.totalPayableAmount) },
        ],
        rawData: {
          interestType,
          principal,
          rate,
          timePeriod,
          timeUnit,
          compoundingFreq,
        },
      }
    : undefined;

  return (
    <CalculatorShell
      calculatorId="interest"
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
              Interest Mode & Inputs
            </h2>
          </div>

          {/* Separate Simple vs Compound Tabs */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-gray-100 dark:bg-gray-800">
            <button
              type="button"
              onClick={() => setInterestType('simple')}
              className={`py-2.5 rounded-lg text-sm font-bold transition-all ${
                interestType === 'simple'
                  ? 'bg-[#15803D] text-white shadow-xs'
                  : 'text-gray-600 dark:text-gray-300'
              }`}
            >
              Simple Interest
            </button>
            <button
              type="button"
              onClick={() => setInterestType('compound')}
              className={`py-2.5 rounded-lg text-sm font-bold transition-all ${
                interestType === 'compound'
                  ? 'bg-[#15803D] text-white shadow-xs'
                  : 'text-gray-600 dark:text-gray-300'
              }`}
            >
              Compound Interest
            </button>
          </div>

          <FormField
            id="int-principal"
            label="Principal Amount"
            value={principal}
            onChange={setPrincipal}
            prefix="₹"
            placeholder="e.g., 50000"
            hint="Loan or deposit amount"
            error={errors.principal}
            required
          />

          <FormField
            id="int-rate"
            label="Annual Interest Rate"
            value={rate}
            onChange={setRate}
            suffix="% p.a."
            placeholder="e.g., 9"
            hint="Example: Kisan Credit Card is ~7% (4% with prompt repayment)"
            error={errors.rate}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              id="int-time"
              label="Time Period"
              value={timePeriod}
              onChange={setTimePeriod}
              suffix={timeUnit}
              placeholder="e.g., 12"
              error={errors.timePeriod}
              required
              rightElement={
                <div className="inline-flex rounded-lg bg-gray-100 dark:bg-gray-800 p-0.5 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setTimeUnit('months')}
                    className={`px-2 py-0.5 rounded-md ${
                      timeUnit === 'months'
                        ? 'bg-white dark:bg-gray-700 text-[#15803D] dark:text-emerald-300 shadow-xs'
                        : 'text-gray-500'
                    }`}
                  >
                    Months
                  </button>
                  <button
                    type="button"
                    onClick={() => setTimeUnit('years')}
                    className={`px-2 py-0.5 rounded-md ${
                      timeUnit === 'years'
                        ? 'bg-white dark:bg-gray-700 text-[#15803D] dark:text-emerald-300 shadow-xs'
                        : 'text-gray-500'
                    }`}
                  >
                    Years
                  </button>
                </div>
              }
            />

            {interestType === 'compound' && (
              <div className="space-y-1.5">
                <label
                  htmlFor="int-comp-freq"
                  className="block text-sm font-semibold text-gray-800 dark:text-gray-200"
                >
                  Compounding Frequency
                </label>
                <select
                  id="int-comp-freq"
                  value={compoundingFreq}
                  onChange={(e) =>
                    setCompoundingFreq(e.target.value as CompoundingFrequency)
                  }
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3.5 py-2.5 text-base font-medium text-gray-900 dark:text-white focus:outline-none focus:border-[#15803D]"
                >
                  <option value="yearly">Yearly</option>
                  <option value="half_yearly">Half-Yearly</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          {!result ? (
            <EmptyResultState message="Enter principal, annual rate, and time period to calculate interest." />
          ) : (
            <>
              <HeroResult
                label={`Total Payable (${interestType === 'simple' ? 'Simple' : 'Compound'} Interest)`}
                value={formatINR(result.totalPayableAmount)}
                subtitle={`Duration: ${formatNumber(result.timeInYears, 2)} years • Rate: ${rate}% p.a.`}
              />

              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <ResultStat
                  label="Principal Amount"
                  value={formatINR(result.principal)}
                />
                <ResultStat
                  label="Interest Amount"
                  value={formatINR(result.interestAmount)}
                  highlight="yellow"
                />
                <ResultStat
                  label="Total Payable"
                  value={formatINR(result.totalPayableAmount)}
                  highlight="green"
                />
              </div>
            </>
          )}
        </div>
      </div>
    </CalculatorShell>
  );
};
