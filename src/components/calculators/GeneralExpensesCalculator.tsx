import React, { useMemo, useState } from 'react';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { GeneralExpense, GeneralExpenseCategory } from '../../types/calculator';
import {
  GENERAL_EXPENSE_CATEGORIES,
  summarizeGeneralExpenses,
} from '../../utils/calculations';
import { formatDateDisplay, formatINR, getTodayISO } from '../../utils/format';
import { parseNum, validatePositive } from '../../utils/validation';
import { CalculatorShell } from '../ui/CalculatorShell';
import { FormField } from '../ui/FormField';
import { EmptyResultState, HeroResult, ResultStat } from '../ui/ResultCard';

export const GeneralExpensesCalculator: React.FC = () => {
  const {
    generalExpenses,
    addGeneralExpense,
    updateGeneralExpense,
    deleteGeneralExpense,
  } = useApp();

  const today = getTodayISO();
  const [selectedYear, setSelectedYear] = useState(Number(today.slice(0, 4)));
  const [selectedMonth, setSelectedMonth] = useState(Number(today.slice(5, 7)));

  const [editingId, setEditingId] = useState<string | null>(null);
  const [category, setCategory] = useState<GeneralExpenseCategory>('Labour');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(today);
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const summary = useMemo(
    () => summarizeGeneralExpenses(generalExpenses, selectedYear, selectedMonth),
    [generalExpenses, selectedYear, selectedMonth]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amtErr = validatePositive(amount, 'Amount', false);
    if (amtErr) {
      setFormError(amtErr);
      return;
    }
    if (!date) {
      setFormError('Please select an expense date.');
      return;
    }
    setFormError(null);

    const payload = {
      category,
      amount: parseNum(amount),
      date,
      description: description.trim() || `${category} expense`,
    };

    if (editingId) {
      updateGeneralExpense(editingId, payload);
      setEditingId(null);
    } else {
      addGeneralExpense(payload);
    }
    setAmount('');
    setDescription('');
  };

  const handleEdit = (item: GeneralExpense) => {
    setEditingId(item.id);
    setCategory(item.category);
    setAmount(String(item.amount));
    setDate(item.date);
    setDescription(item.description);
  };

  const handleReset = () => {
    setEditingId(null);
    setCategory('Labour');
    setAmount('');
    setDate(getTodayISO());
    setDescription('');
    setFormError(null);
  };

  const handleSample = () => {
    setCategory('Labour');
    setAmount('1800');
    setDate(getTodayISO());
    setDescription('Weeding & bund clearing wages (4 workers)');
  };

  const monthName = new Date(selectedYear, selectedMonth - 1, 1).toLocaleString(
    'en-IN',
    { month: 'long' }
  );

  const saveData =
    generalExpenses.length > 0
      ? {
          defaultTitle: `Farm Expenses Summary (${monthName} ${selectedYear})`,
          primaryLabel: 'Total All-Time Expenses',
          primaryValue: formatINR(summary.totalAllTime),
          inputsSummary: [
            { label: 'Total Entries', value: `${generalExpenses.length} expenses` },
            { label: 'Selected Period', value: `${monthName} ${selectedYear}` },
          ],
          resultsSummary: [
            { label: `${monthName} Total`, value: formatINR(summary.monthlyTotal) },
            { label: `${selectedYear} Yearly Total`, value: formatINR(summary.yearlyTotal) },
            { label: 'All-Time Total', value: formatINR(summary.totalAllTime) },
          ],
        }
      : undefined;

  return (
    <CalculatorShell
      calculatorId="general-expenses"
      onReset={handleReset}
      onFillSample={handleSample}
      canSave={generalExpenses.length > 0}
      saveData={saveData}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Add / Edit Expense Form */}
        <div className="lg:col-span-5 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-4">
          <h2 className="text-base font-bold text-gray-900 dark:text-white">
            {editingId ? 'Edit Expense Entry' : 'Add Farm Expense'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="exp-category"
                className="block text-sm font-semibold text-gray-800 dark:text-gray-200"
              >
                Category
              </label>
              <select
                id="exp-category"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as GeneralExpenseCategory)
                }
                className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3.5 py-2.5 text-base font-medium text-gray-900 dark:text-white focus:outline-none focus:border-[#15803D]"
              >
                {GENERAL_EXPENSE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <FormField
              id="exp-amount"
              label="Amount"
              value={amount}
              onChange={setAmount}
              prefix="₹"
              placeholder="e.g., 1500"
              hint="Enter expense amount in Rupees"
              required
            />

            <FormField
              id="exp-date"
              label="Expense Date"
              type="date"
              value={date}
              onChange={setDate}
              required
            />

            <FormField
              id="exp-desc"
              label="Description"
              type="text"
              value={description}
              onChange={setDescription}
              placeholder="e.g., Borewell motor repair or wages"
            />

            {formError && (
              <p className="text-xs font-semibold text-red-600 dark:text-red-400">
                {formError}
              </p>
            )}

            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-sm font-semibold transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>{editingId ? 'Update Expense' : 'Add Expense'}</span>
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="py-2.5 px-4 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-semibold text-gray-600 dark:text-gray-300"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Right: Summaries & Recent History */}
        <div className="lg:col-span-7 space-y-4">
          <HeroResult
            label="Total All-Time Farm Expenses"
            value={formatINR(summary.totalAllTime)}
            subtitle={`${generalExpenses.length} recorded transactions`}
          />

          {/* Period Selectors */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-bold text-gray-900 dark:text-white">
                Monthly & Yearly Summary
              </span>
              <div className="flex items-center gap-2">
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(Number(e.target.value))}
                  aria-label="Select month"
                  className="rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-2.5 py-1.5 text-xs font-semibold text-gray-800 dark:text-gray-200"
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
                  aria-label="Select year"
                  className="rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-2.5 py-1.5 text-xs font-semibold text-gray-800 dark:text-gray-200"
                >
                  {[2024, 2025, 2026, 2027].map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <ResultStat
                label={`${monthName} ${selectedYear}`}
                value={formatINR(summary.monthlyTotal)}
                highlight="green"
              />
              <ResultStat
                label={`Year ${selectedYear}`}
                value={formatINR(summary.yearlyTotal)}
                highlight="yellow"
              />
            </div>

            {/* Category Pills */}
            <div className="flex flex-wrap gap-2 pt-1">
              {summary.byCategory
                .filter((c) => c.amount > 0)
                .map((c) => (
                  <span
                    key={c.category}
                    className="text-xs font-semibold px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200"
                  >
                    {c.category}: {formatINR(c.amount)}
                  </span>
                ))}
            </div>
          </div>

          {/* Expense History List */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 space-y-3">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white">
              Expense History ({generalExpenses.length})
            </h3>
            {generalExpenses.length === 0 ? (
              <EmptyResultState
                title="No expenses recorded"
                message="Use the form on the left to add labour, transport, electricity, or equipment expenses."
              />
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {generalExpenses.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300">
                          {item.category}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {formatDateDisplay(item.date)}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white mt-1 truncate">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-sm font-extrabold text-gray-900 dark:text-white">
                        {formatINR(item.amount)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleEdit(item)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-[#15803D] hover:bg-emerald-50 dark:hover:bg-emerald-950"
                        aria-label="Edit expense"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteGeneralExpense(item.id)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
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
      </div>
    </CalculatorShell>
  );
};
