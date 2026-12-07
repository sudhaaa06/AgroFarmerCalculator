import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CALCULATORS } from '../data/calculators';
import { CalculatorCategory } from '../types/calculator';
import { CalculatorCard } from './Dashboard';
import { FarmPanoramaCard } from './ui/ColorfulIllustrations';

const CATEGORIES: Array<{ id: 'all' | CalculatorCategory; label: string }> = [
  { id: 'all', label: 'All (10)' },
  { id: 'machinery', label: 'Machinery & Field' },
  { id: 'land', label: 'Land & Area' },
  { id: 'crop', label: 'Crops & Expenses' },
  { id: 'finance', label: 'Loan & Finance' },
];

export const AllCalculators: React.FC = () => {
  const { dict, openCalculator } = useApp();
  const [category, setCategory] = useState<'all' | CalculatorCategory>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CALCULATORS.filter((c) => {
      const catMatch = category === 'all' || c.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.keywords.some((k) => k.includes(q))
      );
    });
  }, [category, query]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
          {dict.navCalculators}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {dict.allCalculatorsSubtitle}
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${
                category === cat.id
                  ? 'bg-[#15803D] text-white shadow-xs'
                  : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-800 hover:border-[#15803D]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter calculators..."
            className="w-full rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 pl-10 pr-8 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:border-[#15803D]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 p-8 text-center">
          <p className="font-bold text-gray-800 dark:text-gray-200">
            No matching calculators found
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Try clearing your search or switching categories.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((calc) => (
            <CalculatorCard key={calc.id} calc={calc} />
          ))}
          {filtered.length % 3 === 1 && (
            <FarmPanoramaCard
              onOpenSatellite={() => openCalculator('land-measurement')}
              onOpenCrop={() => openCalculator('crop')}
            />
          )}
        </div>
      )}
    </div>
  );
};
