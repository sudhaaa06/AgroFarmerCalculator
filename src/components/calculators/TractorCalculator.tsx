import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import { calculateTractorCost } from '../../utils/calculations';
import { formatINR, formatNumber } from '../../utils/format';
import { parseNum, validateOptionalNonNegative, validatePositive } from '../../utils/validation';
import { CalculatorShell } from '../ui/CalculatorShell';
import { FormField } from '../ui/FormField';
import { EmptyResultState, HeroResult, ResultStat } from '../ui/ResultCard';

export const TractorCalculator: React.FC = () => {
  const { settings, pendingRestore, clearPendingRestore } = useApp();

  const [rentalRate, setRentalRate] = useState('750');
  const [hoursPerDay, setHoursPerDay] = useState('6');
  const [days, setDays] = useState('2');
  const [dieselConsumption, setDieselConsumption] = useState('4');
  const [dieselMode, setDieselMode] = useState<'per_hour' | 'total'>('per_hour');
  const [dieselPrice, setDieselPrice] = useState(
    String(settings.defaultDieselPrice || 94)
  );
  const [driverCharge, setDriverCharge] = useState('500');
  const [driverMode, setDriverMode] = useState<'per_day' | 'total'>('per_day');
  const [additionalExpenses, setAdditionalExpenses] = useState('0');

  useEffect(() => {
    if (pendingRestore && pendingRestore.calculatorId === 'tractor' && pendingRestore.rawData) {
      const r = pendingRestore.rawData;
      if (r.rentalRate !== undefined) setRentalRate(String(r.rentalRate));
      if (r.hoursPerDay !== undefined) setHoursPerDay(String(r.hoursPerDay));
      if (r.days !== undefined) setDays(String(r.days));
      if (r.dieselConsumption !== undefined) setDieselConsumption(String(r.dieselConsumption));
      if (r.dieselMode === 'per_hour' || r.dieselMode === 'total') setDieselMode(r.dieselMode);
      if (r.dieselPrice !== undefined) setDieselPrice(String(r.dieselPrice));
      if (r.driverCharge !== undefined) setDriverCharge(String(r.driverCharge));
      if (r.driverMode === 'per_day' || r.driverMode === 'total') setDriverMode(r.driverMode);
      if (r.additionalExpenses !== undefined) setAdditionalExpenses(String(r.additionalExpenses));
      clearPendingRestore();
    }
  }, [pendingRestore, clearPendingRestore]);

  const errors = useMemo(
    () => ({
      rentalRate: validatePositive(rentalRate, 'Tractor rental rate', true),
      hoursPerDay: validatePositive(hoursPerDay, 'Working hours per day', false),
      days: validatePositive(days, 'Number of days', false),
      dieselConsumption: validatePositive(dieselConsumption, 'Diesel consumption', true),
      dieselPrice: validatePositive(dieselPrice, 'Diesel price', true),
      driverCharge: validateOptionalNonNegative(driverCharge, 'Driver charges'),
      additionalExpenses: validateOptionalNonNegative(
        additionalExpenses,
        'Additional expenses'
      ),
    }),
    [
      rentalRate,
      hoursPerDay,
      days,
      dieselConsumption,
      dieselPrice,
      driverCharge,
      additionalExpenses,
    ]
  );

  const hasError = Object.values(errors).some(Boolean);

  const result = useMemo(() => {
    if (hasError) return null;
    return calculateTractorCost({
      rentalRatePerHour: parseNum(rentalRate),
      hoursPerDay: parseNum(hoursPerDay),
      days: parseNum(days),
      dieselConsumption: parseNum(dieselConsumption),
      dieselMode,
      dieselPricePerLitre: parseNum(dieselPrice),
      driverCharge: driverCharge.trim() === '' ? 0 : parseNum(driverCharge),
      driverMode,
      additionalExpenses:
        additionalExpenses.trim() === '' ? 0 : parseNum(additionalExpenses),
    });
  }, [
    hasError,
    rentalRate,
    hoursPerDay,
    days,
    dieselConsumption,
    dieselMode,
    dieselPrice,
    driverCharge,
    driverMode,
    additionalExpenses,
  ]);

  const handleReset = () => {
    setRentalRate('');
    setHoursPerDay('');
    setDays('1');
    setDieselConsumption('');
    setDieselMode('per_hour');
    setDieselPrice(String(settings.defaultDieselPrice || 94));
    setDriverCharge('0');
    setDriverMode('per_day');
    setAdditionalExpenses('0');
  };

  const handleSample = () => {
    setRentalRate('800');
    setHoursPerDay('7.5');
    setDays('2');
    setDieselConsumption('4.5');
    setDieselMode('per_hour');
    setDieselPrice('94.5');
    setDriverCharge('600');
    setDriverMode('per_day');
    setAdditionalExpenses('350');
  };

  const saveData = result
    ? {
        defaultTitle: `Tractor Cost (${formatNumber(result.totalHours)} hrs)`,
        primaryLabel: 'Final Tractor Expense',
        primaryValue: formatINR(result.finalTractorExpense),
        inputsSummary: [
          { label: 'Rental Rate', value: `${formatINR(parseNum(rentalRate))}/hr` },
          { label: 'Duration', value: `${hoursPerDay} hrs/day × ${days} days (${formatNumber(result.totalHours)} hrs)` },
          { label: 'Diesel', value: `${formatNumber(result.totalDieselLitres)} L @ ${formatINR(parseNum(dieselPrice))}/L` },
          { label: 'Driver Charges', value: formatINR(result.driverCost) },
          { label: 'Additional Expenses', value: formatINR(result.additionalCost) },
        ],
        resultsSummary: [
          { label: 'Total Rental Cost', value: formatINR(result.totalRentalCost) },
          { label: 'Diesel Cost', value: formatINR(result.dieselCost) },
          { label: 'Driver Cost', value: formatINR(result.driverCost) },
          { label: 'Additional Cost', value: formatINR(result.additionalCost) },
          { label: 'Final Tractor Expense', value: formatINR(result.finalTractorExpense) },
        ],
        rawData: {
          rentalRate,
          hoursPerDay,
          days,
          dieselConsumption,
          dieselMode,
          dieselPrice,
          driverCharge,
          driverMode,
          additionalExpenses,
        },
      }
    : undefined;

  return (
    <CalculatorShell
      calculatorId="tractor"
      onReset={handleReset}
      onFillSample={handleSample}
      canSave={Boolean(result)}
      saveData={saveData}
      steps={result?.steps}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Inputs */}
        <div className="lg:col-span-7 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-4">
          <h2 className="text-base font-bold text-gray-900 dark:text-white">
            Tractor & Operating Details
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              id="tractor-rate"
              label="Tractor Rental Rate"
              value={rentalRate}
              onChange={setRentalRate}
              prefix="₹"
              suffix="/ hr"
              placeholder="e.g., 750"
              hint="Example: ₹700 – ₹1,000 per hour"
              error={errors.rentalRate}
              required
            />
            <FormField
              id="tractor-hours"
              label="Number of Hours (per day)"
              value={hoursPerDay}
              onChange={setHoursPerDay}
              suffix="hrs/day"
              placeholder="e.g., 6"
              hint="Example: 6.5 hours in a day"
              error={errors.hoursPerDay}
              required
            />
            <FormField
              id="tractor-days"
              label="Number of Days"
              value={days}
              onChange={setDays}
              suffix="days"
              placeholder="e.g., 2"
              hint="Total working days"
              error={errors.days}
              required
            />
            <FormField
              id="tractor-diesel-price"
              label="Diesel Price"
              value={dieselPrice}
              onChange={setDieselPrice}
              prefix="₹"
              suffix="/ Litre"
              placeholder="e.g., 94"
              hint="Current local diesel rate"
              error={errors.dieselPrice}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <FormField
              id="tractor-diesel-cons"
              label="Diesel Consumption"
              value={dieselConsumption}
              onChange={setDieselConsumption}
              suffix={dieselMode === 'per_hour' ? 'L / hr' : 'Litres'}
              placeholder={dieselMode === 'per_hour' ? 'e.g., 4' : 'e.g., 45'}
              hint={
                dieselMode === 'per_hour'
                  ? 'Typical: 3.5 to 5.5 L/hr'
                  : 'Total litres used for all hours'
              }
              error={errors.dieselConsumption}
              rightElement={
                <div className="inline-flex rounded-lg bg-gray-100 dark:bg-gray-800 p-0.5 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setDieselMode('per_hour')}
                    className={`px-2 py-0.5 rounded-md ${
                      dieselMode === 'per_hour'
                        ? 'bg-white dark:bg-gray-700 text-[#15803D] dark:text-emerald-300 shadow-xs'
                        : 'text-gray-500'
                    }`}
                  >
                    Per Hr
                  </button>
                  <button
                    type="button"
                    onClick={() => setDieselMode('total')}
                    className={`px-2 py-0.5 rounded-md ${
                      dieselMode === 'total'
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
              id="tractor-driver"
              label="Driver Charges"
              value={driverCharge}
              onChange={setDriverCharge}
              prefix="₹"
              suffix={driverMode === 'per_day' ? '/ day' : 'total'}
              placeholder="e.g., 500"
              hint="Enter 0 if included in rental"
              error={errors.driverCharge}
              rightElement={
                <div className="inline-flex rounded-lg bg-gray-100 dark:bg-gray-800 p-0.5 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setDriverMode('per_day')}
                    className={`px-2 py-0.5 rounded-md ${
                      driverMode === 'per_day'
                        ? 'bg-white dark:bg-gray-700 text-[#15803D] dark:text-emerald-300 shadow-xs'
                        : 'text-gray-500'
                    }`}
                  >
                    Per Day
                  </button>
                  <button
                    type="button"
                    onClick={() => setDriverMode('total')}
                    className={`px-2 py-0.5 rounded-md ${
                      driverMode === 'total'
                        ? 'bg-white dark:bg-gray-700 text-[#15803D] dark:text-emerald-300 shadow-xs'
                        : 'text-gray-500'
                    }`}
                  >
                    Total
                  </button>
                </div>
              }
            />
          </div>

          <FormField
            id="tractor-extra"
            label="Additional Expenses"
            value={additionalExpenses}
            onChange={setAdditionalExpenses}
            prefix="₹"
            placeholder="e.g., 250"
            hint="Optional: grease, bata/food, minor implement charges"
            error={errors.additionalExpenses}
          />
        </div>

        {/* Results */}
        <div className="lg:col-span-5 space-y-4">
          {!result ? (
            <EmptyResultState message="Fill valid tractor hours, days, and rates to see the total cost." />
          ) : (
            <>
              <HeroResult
                label="Final Tractor Expense"
                value={formatINR(result.finalTractorExpense)}
                subtitle={`Total ${formatNumber(result.totalHours)} working hours • Avg ${formatINR(result.costPerHour)}/hr`}
              />

              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 grid grid-cols-2 gap-3">
                <ResultStat
                  label="Total Rental Cost"
                  value={formatINR(result.totalRentalCost)}
                  subtext={`${formatNumber(result.totalHours)} hrs`}
                  highlight="green"
                />
                <ResultStat
                  label="Diesel Cost"
                  value={formatINR(result.dieselCost)}
                  subtext={`${formatNumber(result.totalDieselLitres)} Litres`}
                  highlight="yellow"
                />
                <ResultStat
                  label="Driver Cost"
                  value={formatINR(result.driverCost)}
                />
                <ResultStat
                  label="Additional Cost"
                  value={formatINR(result.additionalCost)}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </CalculatorShell>
  );
};
