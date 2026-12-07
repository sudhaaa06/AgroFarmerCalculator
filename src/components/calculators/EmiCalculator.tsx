import React, { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { calculateEmi } from '../../utils/calculations';
import { formatINR } from '../../utils/format';
import { parseNum, validateMax, validatePositive } from '../../utils/validation';
import { CalculatorShell } from '../ui/CalculatorShell';
import { FormField } from '../ui/FormField';
import { EmptyResultState, HeroResult, ResultStat } from '../ui/ResultCard';

export const EmiCalculator: React.FC = () => {
  const { pendingRestore, clearPendingRestore } = useApp();

  const [loanAmount, setLoanAmount] = useState('500000');
  const [annualRate, setAnnualRate] = useState('9.5');
  const [tenure, setTenure] = useState('5');
  const [tenureUnit, setTenureUnit] = useState<'months' | 'years'>('years');

  useEffect(() => {
    if (pendingRestore && pendingRestore.calculatorId === 'emi' && pendingRestore.rawData) {
      const r = pendingRestore.rawData;
      if (r.loanAmount !== undefined) setLoanAmount(String(r.loanAmount));
      if (r.annualRate !== undefined) setAnnualRate(String(r.annualRate));
      if (r.tenure !== undefined) setTenure(String(r.tenure));
      if (r.tenureUnit === 'months' || r.tenureUnit === 'years') setTenureUnit(r.tenureUnit);
      clearPendingRestore();
    }
  }, [pendingRestore, clearPendingRestore]);

  const errors = useMemo(() => {
    const maxTenure = tenureUnit === 'years' ? 40 : 480;
    return {
      loanAmount: validatePositive(loanAmount, 'Loan amount', false),
      annualRate:
        validatePositive(annualRate, 'Annual interest rate', true) ||
        validateMax(annualRate, 'Annual interest rate', 60),
      tenure:
        validatePositive(tenure, 'Loan tenure', false) ||
        validateMax(tenure, 'Loan tenure', maxTenure),
    };
  }, [loanAmount, annualRate, tenure, tenureUnit]);

  const hasError = Object.values(errors).some(Boolean);

  const result = useMemo(() => {
    if (hasError) return null;
    return calculateEmi({
      loanAmount: parseNum(loanAmount),
      annualInterestRate: parseNum(annualRate),
      tenure: parseNum(tenure),
      tenureUnit,
    });
  }, [hasError, loanAmount, annualRate, tenure, tenureUnit]);

  const pieData = useMemo(() => {
    if (!result) return [];
    return [
      { name: 'Principal', value: parseNum(loanAmount), color: '#15803D' },
      { name: 'Total Interest', value: result.totalInterest, color: '#EAB308' },
    ];
  }, [result, loanAmount]);

  const handleReset = () => {
    setLoanAmount('');
    setAnnualRate('');
    setTenure('');
  };

  const handleSample = () => {
    setLoanAmount('650000');
    setAnnualRate('10.25');
    setTenure('5');
    setTenureUnit('years');
  };

  const saveData = result
    ? {
        defaultTitle: `Tractor / Farm Loan EMI (${formatINR(parseNum(loanAmount))})`,
        primaryLabel: 'Monthly EMI',
        primaryValue: formatINR(result.monthlyEmi),
        inputsSummary: [
          { label: 'Loan Amount', value: formatINR(parseNum(loanAmount)) },
          { label: 'Interest Rate', value: `${annualRate}% p.a.` },
          { label: 'Tenure', value: `${tenure} ${tenureUnit} (${result.totalMonths} months)` },
        ],
        resultsSummary: [
          { label: 'Monthly EMI', value: formatINR(result.monthlyEmi) },
          { label: 'Total Interest', value: formatINR(result.totalInterest) },
          { label: 'Total Repayment Amount', value: formatINR(result.totalRepaymentAmount) },
        ],
        rawData: { loanAmount, annualRate, tenure, tenureUnit },
      }
    : undefined;

  return (
    <CalculatorShell
      calculatorId="emi"
      onReset={handleReset}
      onFillSample={handleSample}
      canSave={Boolean(result)}
      saveData={saveData}
      steps={result?.steps}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-4">
          <h2 className="text-base font-bold text-gray-900 dark:text-white">
            Loan Details
          </h2>

          <FormField
            id="emi-amount"
            label="Loan Amount"
            value={loanAmount}
            onChange={setLoanAmount}
            prefix="₹"
            placeholder="e.g., 500000"
            hint="Example: ₹5,00,000 for tractor or farm equipment loan"
            error={errors.loanAmount}
            required
          />

          <FormField
            id="emi-rate"
            label="Annual Interest Rate"
            value={annualRate}
            onChange={setAnnualRate}
            suffix="% p.a."
            placeholder="e.g., 9.5"
            hint="Typical agri / tractor loan rate: 8% – 14%"
            error={errors.annualRate}
            required
          />

          <FormField
            id="emi-tenure"
            label="Loan Tenure"
            value={tenure}
            onChange={setTenure}
            suffix={tenureUnit}
            placeholder={tenureUnit === 'years' ? 'e.g., 5' : 'e.g., 60'}
            error={errors.tenure}
            required
            rightElement={
              <div className="inline-flex rounded-lg bg-gray-100 dark:bg-gray-800 p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setTenureUnit('years')}
                  className={`px-2 py-0.5 rounded-md ${
                    tenureUnit === 'years'
                      ? 'bg-white dark:bg-gray-700 text-[#15803D] dark:text-emerald-300 shadow-xs'
                      : 'text-gray-500'
                  }`}
                >
                  Years
                </button>
                <button
                  type="button"
                  onClick={() => setTenureUnit('months')}
                  className={`px-2 py-0.5 rounded-md ${
                    tenureUnit === 'months'
                      ? 'bg-white dark:bg-gray-700 text-[#15803D] dark:text-emerald-300 shadow-xs'
                      : 'text-gray-500'
                  }`}
                >
                  Months
                </button>
              </div>
            }
          />
        </div>

        <div className="lg:col-span-7 space-y-4">
          {!result ? (
            <EmptyResultState message="Enter loan amount, interest rate, and tenure to calculate your monthly EMI." />
          ) : (
            <>
              <HeroResult
                label="Monthly Loan EMI"
                value={formatINR(result.monthlyEmi)}
                subtitle={`For ${result.totalMonths} monthly installments`}
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <ResultStat
                  label="Principal Amount"
                  value={formatINR(parseNum(loanAmount))}
                  highlight="green"
                />
                <ResultStat
                  label="Total Interest"
                  value={formatINR(result.totalInterest)}
                  highlight="yellow"
                />
                <ResultStat
                  label="Total Repayment"
                  value={formatINR(result.totalRepaymentAmount)}
                />
              </div>

              {/* Loan Repayment Breakdown Charts */}
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                <div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-2">
                    Repayment Breakdown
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
                      Principal
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-full bg-[#EAB308]" />
                      Interest
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-2">
                    Yearly Principal vs Interest
                  </h3>
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={result.yearlySchedule}>
                        <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                        <YAxis
                          tick={{ fontSize: 11 }}
                          tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                        />
                        <Tooltip formatter={(val: number) => formatINR(val)} />
                        <Bar
                          dataKey="principalPaid"
                          name="Principal"
                          stackId="a"
                          fill="#15803D"
                          radius={[0, 0, 4, 4]}
                        />
                        <Bar
                          dataKey="interestPaid"
                          name="Interest"
                          stackId="a"
                          fill="#EAB308"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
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
