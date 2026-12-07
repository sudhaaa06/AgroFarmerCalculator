import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Download,
  Edit2,
  ExternalLink,
  Search,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CALCULATORS } from '../data/calculators';
import { CalculatorId, SavedCalculation } from '../types/calculator';
import { formatDateDisplay } from '../utils/format';
import { downloadTextReport, shareCalculationText } from '../utils/storage';

export const SavedCalculationsPage: React.FC = () => {
  const {
    savedCalculations,
    openCalculator,
    deleteSavedCalculation,
    renameSavedCalculation,
    navigateTo,
    dict,
    showToast,
  } = useApp();

  const [query, setQuery] = useState('');
  const [filterCalc, setFilterCalc] = useState<'all' | CalculatorId>('all');
  const [editing, setEditing] = useState<SavedCalculation | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editNotes, setEditNotes] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return savedCalculations.filter((item) => {
      if (filterCalc !== 'all' && item.calculatorId !== filterCalc) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.calculatorName.toLowerCase().includes(q) ||
        (item.notes?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [savedCalculations, filterCalc, query]);

  const startEdit = (item: SavedCalculation) => {
    setEditing(item);
    setEditTitle(item.title);
    setEditNotes(item.notes ?? '');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    renameSavedCalculation(
      editing.id,
      editTitle.trim() || editing.title,
      editNotes.trim() || undefined
    );
    setEditing(null);
  };

  const buildLines = (item: SavedCalculation) => [
    `${item.primaryLabel}: ${item.primaryValue}`,
    '',
    'Inputs:',
    ...item.inputsSummary.map((i) => `  • ${i.label}: ${i.value}`),
    '',
    'Results:',
    ...item.resultsSummary.map((r) => `  • ${r.label}: ${r.value}`),
    ...(item.notes ? ['', `Notes: ${item.notes}`] : []),
  ];

  const handleShare = async (item: SavedCalculation) => {
    const status = await shareCalculationText(item.title, buildLines(item));
    if (status === 'copied') showToast('Copied to clipboard');
  };

  const handleDownload = (item: SavedCalculation) => {
    downloadTextReport(
      `${item.calculatorId}-${item.id}.txt`,
      item.title,
      buildLines(item)
    );
    showToast('Report downloaded');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
          {dict.navSaved}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {dict.savedPageSubtitle}
        </p>
      </div>

      {savedCalculations.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search saved records..."
              className="w-full rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 pl-10 pr-8 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-[#15803D]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <select
            value={filterCalc}
            onChange={(e) => setFilterCalc(e.target.value as 'all' | CalculatorId)}
            aria-label="Filter by calculator"
            className="rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 px-3.5 py-2.5 text-sm font-semibold text-gray-800 dark:text-gray-200"
          >
            <option value="all">All Calculators ({savedCalculations.length})</option>
            {CALCULATORS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {savedCalculations.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-[#DCFCE7] dark:bg-emerald-950 text-[#15803D] dark:text-emerald-300 flex items-center justify-center mx-auto">
            <Bookmark className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            No Saved Calculations Yet
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto">
            Whenever you calculate tractor costs, land area, crop profits, or loan
            EMIs, tap "Save Result" to store them safely here.
          </p>
          <button
            type="button"
            onClick={() => navigateTo('calculators')}
            className="inline-flex items-center px-4 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-sm font-semibold transition-colors"
          >
            Explore Calculators
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 p-8 text-center">
          <p className="font-bold text-gray-800 dark:text-gray-200">
            No saved records match your filter
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 flex flex-col justify-between gap-4 shadow-xs"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300">
                      {item.calculatorName}
                    </span>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mt-2">
                      {item.title}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Saved on {formatDateDisplay(item.updatedAt)}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {item.primaryLabel}
                    </p>
                    <p className="text-lg font-extrabold text-[#15803D] dark:text-emerald-400">
                      {item.primaryValue}
                    </p>
                  </div>
                </div>

                {item.notes && (
                  <p className="text-xs text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-800/60 rounded-lg px-3 py-2">
                    {item.notes}
                  </p>
                )}

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-100 dark:border-gray-800 text-xs">
                  {item.resultsSummary.slice(0, 4).map((res, idx) => (
                    <div key={idx}>
                      <span className="text-gray-500 dark:text-gray-400 block">
                        {res.label}
                      </span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {res.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-gray-100 dark:border-gray-800">
                <button
                  type="button"
                  onClick={() => openCalculator(item.calculatorId, item)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#DCFCE7] hover:bg-emerald-200/80 text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300 text-xs font-bold transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open in Calculator</span>
                </button>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="p-1.5 rounded-lg text-gray-500 hover:text-[#15803D] hover:bg-gray-100 dark:hover:bg-gray-800"
                    aria-label="Edit saved title"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShare(item)}
                    className="p-1.5 rounded-lg text-gray-500 hover:text-[#15803D] hover:bg-gray-100 dark:hover:bg-gray-800"
                    aria-label="Share calculation"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload(item)}
                    className="p-1.5 rounded-lg text-gray-500 hover:text-[#15803D] hover:bg-gray-100 dark:hover:bg-gray-800"
                    aria-label="Download report"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSavedCalculation(item.id)}
                    className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                    aria-label="Delete saved calculation"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 w-full max-w-md p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Edit Saved Record
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1 text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-1">Title</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-gray-600 dark:text-gray-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-[#15803D] text-white"
                >
                  Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
