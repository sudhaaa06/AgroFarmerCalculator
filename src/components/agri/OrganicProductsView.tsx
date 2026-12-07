import React, { useMemo, useState } from 'react';
import { Calculator, Leaf } from 'lucide-react';
import {
  calculateOrganicInputNeed,
  ORGANIC_PRODUCTS,
  OrganicRole,
} from '../../data/agriServicesData';
import { formatINR } from '../../utils/format';

const ROLES: Array<'All' | OrganicRole> = [
  'All',
  'Soil Enricher',
  'Growth Promoter',
  'Bio-Fertilizer',
  'Bio-Pest Control',
];

export const OrganicProductsView: React.FC = () => {
  const [role, setRole] = useState<'All' | OrganicRole>('All');
  const [acresInput, setAcresInput] = useState('2');
  const acres = Math.max(0, Number(acresInput) || 0);

  const filtered = useMemo(
    () => ORGANIC_PRODUCTS.filter((p) => role === 'All' || p.role === role),
    [role]
  );

  return (
    <div className="space-y-5">
      {/* Farm Acreage Dosage Estimator */}
      <div className="rounded-2xl bg-gradient-to-r from-[#14532D] to-[#15803D] text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-[#FDE047]" />
            <h2 className="text-base sm:text-lg font-bold">
              Organic Input Dosage & Cost Planner
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-emerald-100">
            Enter your farm area in acres to auto-calculate exact organic quantity and ₹ budget for each input.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 bg-white/15 rounded-xl px-3.5 py-2">
          <label htmlFor="organic-acres" className="text-xs font-bold text-emerald-100">
            Area (Acres):
          </label>
          <input
            id="organic-acres"
            type="number"
            min="0.1"
            step="0.25"
            value={acresInput}
            onChange={(e) => setAcresInput(e.target.value)}
            className="w-20 rounded-lg bg-white text-gray-900 font-bold text-sm px-2.5 py-1.5 focus:outline-none"
          />
        </div>
      </div>

      {/* Role Tabs */}
      <div className="flex flex-wrap gap-2">
        {ROLES.map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRole(r)}
            className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
              role === r
                ? 'bg-[#15803D] text-white'
                : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-800'
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      {/* Organic Product Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item) => {
          const calc = calculateOrganicInputNeed(item, acres);
          return (
            <div
              key={item.id}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-lime-100 text-lime-800 dark:bg-lime-950 dark:text-lime-300">
                      {item.role}
                    </span>
                    <span className="text-[11px] text-gray-500 dark:text-gray-400">
                      {item.certification}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white mt-1.5 flex items-center gap-1.5">
                    <Leaf className="w-4 h-4 text-[#15803D] shrink-0" />
                    <span>{item.name}</span>
                  </h3>
                </div>
                <span className="text-xs font-extrabold text-[#15803D] dark:text-emerald-400 shrink-0">
                  {formatINR(item.pricePerUnit)}/{item.dosageUnit === 'Litres' ? 'L' : 'kg'}
                </span>
              </div>

              <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                <strong>Method:</strong> {item.applicationMethod}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{item.benefits}</p>

              <div className="rounded-xl bg-[#F8FAF7] dark:bg-gray-800/70 border border-emerald-100 dark:border-gray-700 p-3 flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400">
                    For {acres} acre{acres === 1 ? '' : 's'} ({item.dosagePerAcre} {item.dosageUnit}/acre)
                  </p>
                  <p className="text-sm font-extrabold text-gray-900 dark:text-white">
                    {calc.requiredQuantity} {item.dosageUnit} needed
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-gray-500 dark:text-gray-400">Est. Input Cost</p>
                  <p className="text-base font-extrabold text-[#15803D] dark:text-emerald-400">
                    {formatINR(calc.estimatedCost)}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
