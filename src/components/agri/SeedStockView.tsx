import React, { useMemo, useState } from 'react';
import { Calculator, MapPin, Plus, Search, Sprout, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getStockStatus, SeedStockItem } from '../../data/agriServicesData';
import { TAMIL_NADU_DISTRICTS } from '../../data/tamilNaduPlaces';
import { loadSeedStock, saveSeedStock } from '../../utils/agriStorage';
import { formatINR } from '../../utils/format';

export const SeedStockView: React.FC = () => {
  const { showToast } = useApp();
  const [seeds, setSeeds] = useState<SeedStockItem[]>(() => loadSeedStock());
  const [cropFilter, setCropFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [acresInput, setAcresInput] = useState('2');
  const [useSubsidy, setUseSubsidy] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);

  const [newCrop, setNewCrop] = useState('Paddy');
  const [newVariety, setNewVariety] = useState('');
  const [newDistrict, setNewDistrict] = useState('Thanjavur');
  const [newCenter, setNewCenter] = useState('');
  const [newStockKg, setNewStockKg] = useState('500');
  const [newRateKg, setNewRateKg] = useState('25');
  const [newPrice, setNewPrice] = useState('46');
  const [newSubsidyPrice, setNewSubsidyPrice] = useState('28');

  const acres = Math.max(0, Number(acresInput) || 0);

  const crops = useMemo(
    () => ['All', ...Array.from(new Set(seeds.map((s) => s.crop))).sort()],
    [seeds]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return seeds.filter((item) => {
      if (cropFilter !== 'All' && item.crop !== cropFilter) return false;
      if (!q) return true;
      return (
        item.crop.toLowerCase().includes(q) ||
        item.variety.toLowerCase().includes(q) ||
        item.district.toLowerCase().includes(q) ||
        item.centerName.toLowerCase().includes(q)
      );
    });
  }, [seeds, cropFilter, query]);

  const adjustStock = (id: string, deltaKg: number) => {
    const next = seeds.map((s) =>
      s.id === id ? { ...s, stockKg: Math.max(0, s.stockKg + deltaKg) } : s
    );
    setSeeds(next);
    saveSeedStock(next);
  };

  const handleAddSeed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVariety.trim() || !newCenter.trim()) {
      showToast('Enter variety name and AEC / Seed center', 'error');
      return;
    }
    const created: SeedStockItem = {
      id: `seed-custom-${Date.now()}`,
      crop: newCrop.trim() || 'Paddy',
      variety: newVariety.trim(),
      seedClass: 'Certified',
      germinationPct: 85,
      stockKg: Math.max(0, Number(newStockKg) || 0),
      seedRateKgPerAcre: Math.max(1, Number(newRateKg) || 10),
      regularPricePerKg: Math.max(1, Number(newPrice) || 50),
      subsidyPricePerKg: Math.max(1, Number(newSubsidyPrice) || 35),
      district: newDistrict,
      centerName: newCenter.trim(),
      durationDays: '110-120 days',
      isCustom: true,
    };
    const next = [created, ...seeds];
    setSeeds(next);
    saveSeedStock(next);
    setNewVariety('');
    setNewCenter('');
    setShowAddForm(false);
    showToast('Seed stock lot added');
  };

  const removeCustom = (id: string) => {
    const next = seeds.filter((s) => s.id !== id);
    setSeeds(next);
    saveSeedStock(next);
    showToast('Seed entry deleted', 'info');
  };

  return (
    <div className="space-y-5">
      {/* Seed Requirement Planner Bar */}
      <div className="rounded-2xl bg-gradient-to-r from-[#14532D] to-teal-700 text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-[#FDE047]" />
            <h2 className="text-base sm:text-lg font-bold">
              Seed Stock Position & Acreage Planner
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-emerald-100">
            Check live quintal/kg seed availability, germination %, and required seed quantity for your acreage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-bold bg-white/15 px-3 py-2 rounded-xl cursor-pointer">
            <input
              type="checkbox"
              checked={useSubsidy}
              onChange={(e) => setUseSubsidy(e.target.checked)}
              className="accent-[#FDE047] w-4 h-4"
            />
            <span>Govt Subsidy Rate</span>
          </label>
          <div className="flex items-center gap-2 bg-white/15 rounded-xl px-3 py-1.5">
            <span className="text-xs font-bold">Acres:</span>
            <input
              type="number"
              min="0.25"
              step="0.25"
              value={acresInput}
              onChange={(e) => setAcresInput(e.target.value)}
              className="w-16 rounded-lg bg-white text-gray-900 font-bold text-sm px-2 py-1"
            />
          </div>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ADT 43, CO 51, Groundnut, district..."
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 pl-10 pr-8 py-2 text-sm"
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
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#15803D] text-white text-xs sm:text-sm font-bold self-start"
          >
            <Plus className="w-4 h-4" />
            <span>Add Seed Lot</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {crops.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCropFilter(c)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                cropFilter === c
                  ? 'bg-[#15803D] text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAddSeed}
          className="bg-white dark:bg-gray-900 rounded-2xl border border-emerald-200 dark:border-emerald-900 p-4 space-y-3"
        >
          <h3 className="text-sm font-bold text-gray-900 dark:text-white">
            Add Certified Seed Lot
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              placeholder="Crop (e.g., Paddy)"
              value={newCrop}
              onChange={(e) => setNewCrop(e.target.value)}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Variety (e.g., BPT 5204)"
              value={newVariety}
              onChange={(e) => setNewVariety(e.target.value)}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm"
            />
            <select
              value={newDistrict}
              onChange={(e) => setNewDistrict(e.target.value)}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm"
            >
              {TAMIL_NADU_DISTRICTS.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="AEC / Seed Depot Name"
              value={newCenter}
              onChange={(e) => setNewCenter(e.target.value)}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="Stock (kg)"
              value={newStockKg}
              onChange={(e) => setNewStockKg(e.target.value)}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="Seed Rate kg/acre"
              value={newRateKg}
              onChange={(e) => setNewRateKg(e.target.value)}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="Regular ₹/kg"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="Subsidy ₹/kg"
              value={newSubsidyPrice}
              onChange={(e) => setNewSubsidyPrice(e.target.value)}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 text-xs font-semibold text-gray-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#15803D] text-white text-xs font-bold"
            >
              Save Seed Lot
            </button>
          </div>
        </form>
      )}

      {/* Seed Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item) => {
          const status = getStockStatus(item.stockKg, 350);
          const unitPrice = useSubsidy ? item.subsidyPricePerKg : item.regularPricePerKg;
          const reqKg = Math.round(item.seedRateKgPerAcre * acres * 10) / 10;
          const reqCost = Math.round(reqKg * unitPrice);

          return (
            <div
              key={item.id}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300">
                      {item.crop} • {item.seedClass}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        status === 'in-stock'
                          ? 'bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300'
                          : status === 'limited'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {status === 'in-stock'
                        ? 'Available'
                        : status === 'limited'
                          ? 'Low Stock'
                          : 'Nil'}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white mt-1.5 flex items-center gap-1.5">
                    <Sprout className="w-4 h-4 text-[#15803D] shrink-0" />
                    <span>{item.variety}</span>
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Duration: {item.durationDays} • Germination: <strong>{item.germinationPct}%</strong>
                  </p>
                </div>

                {item.isCustom && (
                  <button
                    type="button"
                    onClick={() => removeCustom(item.id)}
                    className="p-1.5 text-gray-400 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <p className="text-xs text-gray-600 dark:text-gray-300 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
                <span>
                  {item.centerName}, <strong>{item.district}</strong>
                </span>
              </p>

              <div className="rounded-xl bg-[#F8FAF7] dark:bg-gray-800/70 border border-gray-100 dark:border-gray-700 p-3 flex items-center justify-between text-xs">
                <div>
                  <span className="text-gray-500 dark:text-gray-400 block">
                    Need for {acres} ac ({item.seedRateKgPerAcre} kg/ac)
                  </span>
                  <strong className="text-sm text-gray-900 dark:text-white">
                    {reqKg} kg ({formatINR(reqCost)})
                  </strong>
                </div>
                <div className="text-right">
                  <span className="text-gray-500 dark:text-gray-400 block">
                    {useSubsidy ? 'Subsidy Rate' : 'Regular Rate'}
                  </span>
                  <strong className="text-sm text-[#15803D] dark:text-emerald-400">
                    {formatINR(unitPrice)}/kg
                  </strong>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  Stock Position: <strong className="text-gray-900 dark:text-white">{(item.stockKg / 100).toFixed(1)} qtl</strong> ({item.stockKg} kg)
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => adjustStock(item.id, -50)}
                    className="px-2 py-1 rounded-lg bg-gray-100 dark:bg-gray-800 text-xs font-bold"
                  >
                    −50kg
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustStock(item.id, 50)}
                    className="px-2 py-1 rounded-lg bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300 text-xs font-bold"
                  >
                    +50kg
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
