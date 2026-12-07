import React, { useMemo, useState } from 'react';
import { FileText, Plus, Trash2, Wallet } from 'lucide-react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { GeneralExpenseCategory } from '../types/calculator';
import {
  GENERAL_EXPENSE_CATEGORIES,
  summarizeGeneralExpenses,
} from '../utils/calculations';
import { formatDateDisplay, formatINR, getTodayISO } from '../utils/format';
import {
  buildCropExpenseReportOptions,
  buildIncomeAndProfitLossReportOptions,
  exportPdfReport,
} from '../utils/pdfReport';
import { HeroResult, ResultStat } from './ui/ResultCard';

export const ExpenseHistoryPage: React.FC = () => {
  const {
    generalExpenses,
    deleteGeneralExpense,
    cropExpenses,
    deleteCropExpenseRecord,
    harvestRecords,
    settings,
    openCalculator,
    dict,
  } = useApp();

  const today = getTodayISO();
  const [tab, setTab] = useState<'general' | 'crop'>('general');
  const [selectedYear, setSelectedYear] = useState(Number(today.slice(0, 4)));
  const [selectedMonth, setSelectedMonth] = useState(Number(today.slice(5, 7)));
  const [categoryFilter, setCategoryFilter] = useState<
    'all' | GeneralExpenseCategory
  >('all');

  const summary = useMemo(
    () => summarizeGeneralExpenses(generalExpenses, selectedYear, selectedMonth),
    [generalExpenses, selectedYear, selectedMonth]
  );

  const filteredGeneral = useMemo(
    () =>
      generalExpenses.filter(
        (e) => categoryFilter === 'all' || e.category === categoryFilter
      ),
    [generalExpenses, categoryFilter]
  );

  const totalCropSpent = useMemo(
    () => cropExpenses.reduce((sum, r) => sum + r.totalExpense, 0),
    [cropExpenses]
  );

  const totalCropProfit = useMemo(
    () => cropExpenses.reduce((sum, r) => sum + r.netProfitOrLoss, 0),
    [cropExpenses]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
            {dict.expensePageTitle}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {dict.expensePageSubtitle}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              exportPdfReport(
                tab === 'general'
                  ? buildCropExpenseReportOptions(
                      cropExpenses,
                      generalExpenses,
                      settings.farmerName,
                      settings.location
                    )
                  : buildIncomeAndProfitLossReportOptions(
                      harvestRecords,
                      cropExpenses,
                      generalExpenses,
                      settings.farmerName,
                      settings.location
                    )
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:border-[#15803D] text-sm font-semibold transition-colors"
          >
            <FileText className="w-4 h-4 text-[#15803D]" />
            <span>{tab === 'general' ? 'Expense PDF' : 'P&L PDF'}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              openCalculator(tab === 'general' ? 'general-expenses' : 'crop-expenses')
            }
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-sm font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{tab === 'general' ? 'Add Farm Expense' : 'Add Crop Record'}</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="inline-flex rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-1">
        <button
          type="button"
          onClick={() => setTab('general')}
          className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${
            tab === 'general'
              ? 'bg-[#15803D] text-white'
              : 'text-gray-600 dark:text-gray-300'
          }`}
        >
          General Farm Expenses ({generalExpenses.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('crop')}
          className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${
            tab === 'crop'
              ? 'bg-[#15803D] text-white'
              : 'text-gray-600 dark:text-gray-300'
          }`}
        >
          Crop-Wise Expenses ({cropExpenses.length})
        </button>
      </div>

      {tab === 'general' ? (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <HeroResult
              label="All-Time Farm Expenses"
              value={formatINR(summary.totalAllTime)}
              subtitle={`${generalExpenses.length} entries`}
            />
            <ResultStat
              label={`Selected Month (${selectedMonth}/${selectedYear})`}
              value={formatINR(summary.monthlyTotal)}
              highlight="green"
            />
            <ResultStat
              label={`Year ${selectedYear} Total`}
              value={formatINR(summary.yearlyTotal)}
              highlight="yellow"
            />
          </div>

          {generalExpenses.length > 0 && (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-bold text-gray-900 dark:text-white">
                  Monthly Expense Trend ({selectedYear})
                </h2>
                <div className="flex items-center gap-2">
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(Number(e.target.value))}
                    className="rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-2.5 py-1.5 text-xs font-semibold"
                  >
                    {Array.from({ length: 12 }, (_, idx) => (
                      <option key={idx + 1} value={idx + 1}>
                        {new Date(2026, idx, 1).toLocaleString('en-IN', {
                          month: 'short',
                        })}
                      </option>
                    ))}
                  </select>
                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(Number(e.target.value))}
                    className="rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-2.5 py-1.5 text-xs font-semibold"
                  >
                    {[2024, 2025, 2026, 2027].map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={summary.monthlySeries}>
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis
                      tick={{ fontSize: 11 }}
                      tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                    />
                    <Tooltip formatter={(val: number) => formatINR(val)} />
                    <Bar dataKey="amount" fill="#15803D" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Category Filter + Table */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold text-gray-900 dark:text-white">
                Transactions
              </h2>
              <select
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(
                    e.target.value as 'all' | GeneralExpenseCategory
                  )
                }
                className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-1.5 text-xs font-semibold"
              >
                <option value="all">All Categories</option>
                {GENERAL_EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {filteredGeneral.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <Wallet className="w-10 h-10 text-gray-400 mx-auto" />
                <p className="font-bold text-gray-800 dark:text-gray-200">
                  No expenses found
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Add expenses inside the General Expenses Calculator to track them here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100 dark:divide-gray-800">
                {filteredGeneral.map((exp) => (
                  <div
                    key={exp.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300">
                          {exp.category}
                        </span>
                        <span className="text-xs text-gray-500">
                          {formatDateDisplay(exp.date)}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white mt-1">
                        {exp.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-base font-extrabold text-gray-900 dark:text-white">
                        {formatINR(exp.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteGeneralExpense(exp.id)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-600"
                        aria-label="Delete expense"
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
      ) : (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ResultStat
              label="Total Crop Cultivation Cost"
              value={formatINR(totalCropSpent)}
              highlight="yellow"
            />
            <ResultStat
              label="Combined Net Profit / Loss"
              value={`${totalCropProfit >= 0 ? '+' : '-'}${formatINR(Math.abs(totalCropProfit))}`}
              highlight={totalCropProfit >= 0 ? 'green' : 'red'}
            />
          </div>

          {cropExpenses.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 p-10 text-center space-y-2">
              <p className="font-bold text-gray-800 dark:text-gray-200">
                No crop-wise expense records saved
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Use the Crop Expenses Calculator to save detailed cultivation budgets.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {cropExpenses.map((rec) => (
                <div
                  key={rec.id}
                  className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                        {rec.cropName}
                      </h3>
                      <p className="text-xs text-gray-500">
                        {rec.season} • {rec.landAreaAcres} Acres •{' '}
                        {formatDateDisplay(rec.date)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteCropExpenseRecord(rec.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-600"
                      aria-label="Delete crop expense record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-100 dark:border-gray-800 text-xs">
                    <div>
                      <span className="text-gray-500 block">Total Cost</span>
                      <span className="font-bold text-sm">
                        {formatINR(rec.totalExpense)}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500 block">Cost/Acre</span>
                      <span className="font-bold text-sm">
                        {formatINR(rec.costPerAcre)}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500 block">Net Result</span>
                      <span
                        className={`font-extrabold text-sm ${
                          rec.netProfitOrLoss >= 0
                            ? 'text-[#15803D] dark:text-emerald-400'
                            : 'text-red-600'
                        }`}
                      >
                        {rec.netProfitOrLoss >= 0 ? '+' : '-'}
                        {formatINR(Math.abs(rec.netProfitOrLoss))}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
