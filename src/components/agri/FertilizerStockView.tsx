import React, { useMemo, useState } from 'react';
import { MapPin, PackageCheck, Plus, Search, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  FertilizerStockItem,
  getStockStatus,
  OutletType,
} from '../../data/agriServicesData';
import { TAMIL_NADU_DISTRICTS } from '../../data/tamilNaduPlaces';
import { loadFertilizerStock, saveFertilizerStock } from '../../utils/agriStorage';
import { formatINR } from '../../utils/format';

const OUTLET_TYPES: Array<'All' | OutletType> = [
  'All',
  'PACCS Co-op',
  'TANFED / FPO Depot',
  'Private Dealer',
];

export const FertilizerStockView: React.FC = () => {
  const { showToast } = useApp();
  const [items, setItems] = useState<FertilizerStockItem[]>(() => loadFertilizerStock());
  const [outletFilter, setOutletFilter] = useState<'All' | OutletType>('All');
  const [districtFilter, setDistrictFilter] = useState<string>('All');
  const [query, setQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const [newProduct, setNewProduct] = useState('Neem Coated Urea');
  const [newGrade, setNewGrade] = useState('46-0-0');
  const [newDistrict, setNewDistrict] = useState('Thanjavur');
  const [newDepot, setNewDepot] = useState('');
  const [newOutlet, setNewOutlet] = useState<OutletType>('PACCS Co-op');
  const [newBags, setNewBags] = useState('100');
  const [newWeight, setNewWeight] = useState('45');
  const [newMrp, setNewMrp] = useState('266.5');

  const districtsInList = useMemo(() => {
    const names = Array.from(new Set(items.map((i) => i.district))).sort();
    return ['All', ...names];
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (outletFilter !== 'All' && item.outletType !== outletFilter) return false;
      if (districtFilter !== 'All' && item.district !== districtFilter) return false;
      if (!q) return true;
      return (
        item.productName.toLowerCase().includes(q) ||
        item.gradeNpk.toLowerCase().includes(q) ||
        item.depotName.toLowerCase().includes(q) ||
        item.district.toLowerCase().includes(q)
      );
    });
  }, [items, outletFilter, districtFilter, query]);

  const totalBags = useMemo(
    () => filtered.reduce((acc, i) => acc + i.bagsAvailable, 0),
    [filtered]
  );

  const adjustBags = (id: string, delta: number) => {
    const next = items.map((item) =>
      item.id === id
        ? {
            ...item,
            bagsAvailable: Math.max(0, item.bagsAvailable + delta),
            updatedLabel: 'Just now',
          }
        : item
    );
    setItems(next);
    saveFertilizerStock(next);
  };

  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.trim() || !newDepot.trim()) {
      showToast('Enter fertilizer name and depot / society name', 'error');
      return;
    }
    const created: FertilizerStockItem = {
      id: `fert-custom-${Date.now()}`,
      productName: newProduct.trim(),
      gradeNpk: newGrade.trim() || 'Standard',
      bagWeightKg: Math.max(0.5, Number(newWeight) || 50),
      mrpPerBag: Math.max(1, Number(newMrp) || 266.5),
      district: newDistrict,
      depotName: newDepot.trim(),
      outletType: newOutlet,
      bagsAvailable: Math.max(0, Number(newBags) || 0),
      updatedLabel: 'Added just now',
      isCustom: true,
    };
    const next = [created, ...items];
    setItems(next);
    saveFertilizerStock(next);
    setNewDepot('');
    setShowAddForm(false);
    showToast('Fertilizer stock lot saved');
  };

  const removeCustom = (id: string) => {
    const next = items.filter((i) => i.id !== id);
    setItems(next);
    saveFertilizerStock(next);
    showToast('Entry removed', 'info');
  };

  return (
    <div className="space-y-5">
      {/* Top Filters & Quick Summary */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Urea, DAP, MOP, NPK, PACCS depot..."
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

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-xs sm:text-sm font-semibold"
            >
              {districtsInList.map((d) => (
                <option key={d} value={d}>
                  {d === 'All' ? 'All Districts' : d}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#15803D] text-white text-xs sm:text-sm font-bold"
            >
              <Plus className="w-4 h-4" />
              <span>Add Depot Stock</span>
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap gap-2">
            {OUTLET_TYPES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setOutletFilter(t)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                  outletFilter === t
                    ? 'bg-[#15803D] text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <p className="text-xs font-bold text-[#15803D] dark:text-emerald-400">
            Showing {filtered.length} depots • {totalBags.toLocaleString('en-IN')} bags available
          </p>
        </div>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAddEntry}
          className="bg-white dark:bg-gray-900 rounded-2xl border border-emerald-200 dark:border-emerald-900 p-4 space-y-3"
        >
          <h3 className="text-sm font-bold text-gray-900 dark:text-white">
            Record Local Fertilizer Stock Position
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              placeholder="Fertilizer Name"
              value={newProduct}
              onChange={(e) => setNewProduct(e.target.value)}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="NPK Grade (e.g., 18-46-0)"
              value={newGrade}
              onChange={(e) => setNewGrade(e.target.value)}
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
              placeholder="Depot / Society Name"
              value={newDepot}
              onChange={(e) => setNewDepot(e.target.value)}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm"
            />
            <select
              value={newOutlet}
              onChange={(e) => setNewOutlet(e.target.value as OutletType)}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm"
            >
              {OUTLET_TYPES.filter((o) => o !== 'All').map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
            <input
              type="number"
              placeholder="Bags Available"
              value={newBags}
              onChange={(e) => setNewBags(e.target.value)}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm"
            />
            <input
              type="number"
              step="0.5"
              placeholder="Bag Weight (kg)"
              value={newWeight}
              onChange={(e) => setNewWeight(e.target.value)}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm"
            />
            <input
              type="number"
              step="0.5"
              placeholder="MRP ₹/bag"
              value={newMrp}
              onChange={(e) => setNewMrp(e.target.value)}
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
              Save Stock Entry
            </button>
          </div>
        </form>
      )}

      {/* Stock Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item) => {
          const status = getStockStatus(item.bagsAvailable, 45);
          return (
            <div
              key={item.id}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        status === 'in-stock'
                          ? 'bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300'
                          : status === 'limited'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            : 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                      }`}
                    >
                      {status === 'in-stock'
                        ? 'In Stock'
                        : status === 'limited'
                          ? 'Limited Stock'
                          : 'Out of Stock'}
                    </span>
                    <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                      {item.outletType}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-gray-900 dark:text-white mt-1.5 flex items-center gap-1.5">
                    <PackageCheck className="w-4 h-4 text-[#15803D] shrink-0" />
                    <span>{item.productName}</span>
                  </h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Grade: {item.gradeNpk} • {item.bagWeightKg} kg pack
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
                  {item.depotName}, <strong>{item.district}</strong>
                </span>
              </p>

              <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-800">
                <div>
                  <p className="text-sm font-extrabold text-[#15803D] dark:text-emerald-400">
                    MRP {formatINR(item.mrpPerBag, item.mrpPerBag % 1 !== 0)} / bag
                  </p>
                  <p className="text-[11px] text-gray-400">Updated: {item.updatedLabel}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => adjustBags(item.id, -5)}
                    className="px-2 py-1 rounded-lg bg-gray-100 dark:bg-gray-800 text-xs font-bold"
                    title="Decrease 5 bags"
                  >
                    −5
                  </button>
                  <span className="text-sm font-extrabold text-gray-900 dark:text-white min-w-[4.5rem] text-center">
                    {item.bagsAvailable} bags
                  </span>
                  <button
                    type="button"
                    onClick={() => adjustBags(item.id, 5)}
                    className="px-2 py-1 rounded-lg bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300 text-xs font-bold"
                    title="Add 5 bags"
                  >
                    +5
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
