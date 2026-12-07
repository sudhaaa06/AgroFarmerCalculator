import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import {
  Area,
  AreaChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { calculateSip } from '../../utils/calculations';
import { formatINR } from '../../utils/format';
import { parseNum, validateMax, validatePositive } from '../../utils/validation';
import { CalculatorShell } from '../ui/CalculatorShell';
import { FormField } from '../ui/FormField';
import { EmptyResultState, HeroResult, ResultStat } from '../ui/ResultCard';

export const SipCalculator: React.FC = () => {
  const { pendingRestore, clearPendingRestore } = useApp();

  const [monthlyInvestment, setMonthlyInvestment] = useState('3000');
  const [returnRate, setReturnRate] = useState('12');
  const [durationYears, setDurationYears] = useState('10');

  useEffect(() => {
    if (pendingRestore && pendingRestore.calculatorId === 'sip' && pendingRestore.rawData) {
      const r = pendingRestore.rawData;
      if (r.monthlyInvestment !== undefined)
        setMonthlyInvestment(String(r.monthlyInvestment));
      if (r.returnRate !== undefined) setReturnRate(String(r.returnRate));
      if (r.durationYears !== undefined) setDurationYears(String(r.durationYears));
      clearPendingRestore();
    }
  }, [pendingRestore, clearPendingRestore]);

  const errors = useMemo(
    () => ({
      monthlyInvestment: validatePositive(
        monthlyInvestment,
        'Monthly investment',
        false
      ),
      returnRate:
        validatePositive(returnRate, 'Expected annual return rate', true) ||
        validateMax(returnRate, 'Expected annual return rate', 50),
      durationYears:
        validatePositive(durationYears, 'Investment duration', false) ||
        validateMax(durationYears, 'Investment duration', 50),
    }),
    [monthlyInvestment, returnRate, durationYears]
  );

  const hasError = Object.values(errors).some(Boolean);

  const result = useMemo(() => {
    if (hasError) return null;
    return calculateSip({
      monthlyInvestment: parseNum(monthlyInvestment),
      expectedAnnualReturnRate: parseNum(returnRate),
      durationYears: parseNum(durationYears),
    });
  }, [hasError, monthlyInvestment, returnRate, durationYears]);

  const pieData = useMemo(() => {
    if (!result) return [];
    return [
      {
        name: 'Invested Amount',
        value: result.totalInvestedAmount,
        color: '#15803D',
      },
      {
        name: 'Estimated Returns',
        value: result.estimatedReturns,
        color: '#EAB308',
      },
    ];
  }, [result]);

  const handleReset = () => {
    setMonthlyInvestment('');
    setReturnRate('');
    setDurationYears('');
  };

  const handleSample = () => {
    setMonthlyInvestment('5000');
    setReturnRate('12');
    setDurationYears('12');
  };

  const saveData = result
    ? {
        defaultTitle: `SIP Plan (${formatINR(parseNum(monthlyInvestment))}/mo × ${durationYears} yrs)`,
        primaryLabel: 'Estimated Maturity Value',
        primaryValue: formatINR(result.estimatedMaturityValue),
        inputsSummary: [
          {
            label: 'Monthly Investment',
            value: formatINR(parseNum(monthlyInvestment)),
          },
          { label: 'Expected Annual Return', value: `${returnRate}% p.a.` },
          { label: 'Duration', value: `${durationYears} years` },
        ],
        resultsSummary: [
          {
            label: 'Total Invested Amount',
            value: formatINR(result.totalInvestedAmount),
          },
          {
            label: 'Estimated Returns',
            value: formatINR(result.estimatedReturns),
          },
          {
            label: 'Estimated Maturity Value',
            value: formatINR(result.estimatedMaturityValue),
          },
        ],
        rawData: { monthlyInvestment, returnRate, durationYears },
      }
    : undefined;

  return (
    <CalculatorShell
      calculatorId="sip"
      onReset={handleReset}
      onFillSample={handleSample}
      canSave={Boolean(result)}
      saveData={saveData}
      steps={result?.steps}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-4">
            <h2 className="text-base font-bold text-gray-900 dark:text-white">
              Monthly SIP Details
            </h2>

            <FormField
              id="sip-monthly"
              label="Monthly Investment Amount"
              value={monthlyInvestment}
              onChange={setMonthlyInvestment}
              prefix="₹"
              suffix="/ mo"
              placeholder="e.g., 3000"
              hint="Amount you plan to invest every month"
              error={errors.monthlyInvestment}
              required
            />

            <FormField
              id="sip-rate"
              label="Expected Annual Return Rate"
              value={returnRate}
              onChange={setReturnRate}
              suffix="% p.a."
              placeholder="e.g., 12"
              hint="Typical long-term assumption: 10% – 12%"
              error={errors.returnRate}
              required
            />

            <FormField
              id="sip-years"
              label="Investment Duration"
              value={durationYears}
              onChange={setDurationYears}
              suffix="Years"
              placeholder="e.g., 10"
              hint="Number of years you stay invested"
              error={errors.durationYears}
              required
            />
          </div>

          {/* Mandatory SIP Disclaimer */}
          <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-amber-900 dark:text-amber-200 leading-relaxed">
              <strong>Disclaimer:</strong> SIP calculation results are mathematical
              estimates based on your assumed annual return rate. Mutual fund and
              market investments are subject to market risks, and actual returns are
              not guaranteed.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {!result ? (
            <EmptyResultState message="Enter monthly investment, expected return rate, and duration to estimate future value." />
          ) : (
            <>
              <HeroResult
                label="Estimated Maturity Value"
                value={formatINR(result.estimatedMaturityValue)}
                subtitle={`After ${durationYears} years (${result.totalMonths} monthly investments)`}
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <ResultStat
                  label="Total Invested"
                  value={formatINR(result.totalInvestedAmount)}
                />
                <ResultStat
                  label="Estimated Returns"
                  value={formatINR(result.estimatedReturns)}
                  highlight="yellow"
                />
                <ResultStat
                  label="Maturity Value"
                  value={formatINR(result.estimatedMaturityValue)}
                  highlight="green"
                />
              </div>

              {/* Visual Breakdown Charts */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                <div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-2">
                    Invested vs Returns
                  </h3>
                  <div className="h-52">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          dataKey="value"
                          nameKey="name"
                          innerRadius={52}
                          outerRadius={78}
                          paddingAngle={3}
                        >
                          {pieData.map((entry, idx) => (
                            <Cell key={idx} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(val: number) => formatINR(val)} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex justify-center gap-4 text-xs font-semibold">
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-full bg-[#15803D]" />
                      Invested
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-full bg-[#EAB308]" />
                      Returns
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-2">
                    Wealth Growth Over Time
                  </h3>
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={result.yearlySchedule}>
                        <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                        <YAxis
                          tick={{ fontSize: 11 }}
                          tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                        />
                        <Tooltip formatter={(val: number) => formatINR(val)} />
                        <Area
                          type="monotone"
                          dataKey="totalValue"
                          name="Estimated Value"
                          stroke="#15803D"
                          fill="#DCFCE7"
                          strokeWidth={2}
                        />
                        <Area
                          type="monotone"
                          dataKey="invested"
                          name="Total Invested"
                          stroke="#EAB308"
                          fill="#FEF9C3"
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </CalculatorShell>
  );
};
