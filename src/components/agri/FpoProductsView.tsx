import React, { useMemo, useState } from 'react';
import { Plus, Search, ShoppingBag, Store, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  calculateFpoOrderTotal,
  FpoCategory,
  FpoProductItem,
} from '../../data/agriServicesData';
import { loadFpoProducts, saveFpoProducts } from '../../utils/agriStorage';
import { formatINR } from '../../utils/format';

const CATEGORIES: Array<'All' | FpoCategory> = [
  'All',
  'Grains & Millets',
  'Cold-Pressed Oils',
  'Spices & Pulses',
  'Farm Bio-Inputs',
];

export const FpoProductsView: React.FC = () => {
  const { showToast } = useApp();
  const [products, setProducts] = useState<FpoProductItem[]>(() => loadFpoProducts());
  const [category, setCategory] = useState<'All' | FpoCategory>('All');
  const [query, setQuery] = useState('');
  const [useMemberPrice, setUseMemberPrice] = useState(true);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [showAddForm, setShowAddForm] = useState(false);

  const [newName, setNewName] = useState('');
  const [newFpo, setNewFpo] = useState('');
  const [newDistrict, setNewDistrict] = useState('Erode');
  const [newCategory, setNewCategory] = useState<FpoCategory>('Grains & Millets');
  const [newUnit, setNewUnit] = useState('5 kg Bag');
  const [newRetail, setNewRetail] = useState('450');
  const [newMember, setNewMember] = useState('400');
  const [newStock, setNewStock] = useState('50');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.fpoName.toLowerCase().includes(q) ||
        p.district.toLowerCase().includes(q)
      );
    });
  }, [products, category, query]);

  const orderSummary = useMemo(() => {
    const items = products.map((product) => ({
      product,
      qty: cart[product.id] ?? 0,
    }));
    return calculateFpoOrderTotal(items, useMemberPrice);
  }, [products, cart, useMemberPrice]);

  const adjustQty = (id: string, delta: number) => {
    setCart((prev) => {
      const nextQty = Math.max(0, (prev[id] ?? 0) + delta);
      if (nextQty === 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: nextQty };
    });
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const retail = Number(newRetail);
    const member = Number(newMember);
    const stock = Number(newStock);
    if (!newName.trim() || !newFpo.trim() || retail <= 0) {
      showToast('Enter product name, FPO name, and valid price', 'error');
      return;
    }

    const item: FpoProductItem = {
      id: `fpo-custom-${Date.now()}`,
      name: newName.trim(),
      fpoName: newFpo.trim(),
      district: newDistrict.trim() || 'Tamil Nadu',
      category: newCategory,
      unitLabel: newUnit.trim() || '1 Unit',
      retailPrice: retail,
      memberPrice: member > 0 && member <= retail ? member : retail,
      availableUnits: Number.isFinite(stock) && stock > 0 ? stock : 10,
      grade: 'FPO Direct Lot',
      isCustom: true,
    };

    const next = [item, ...products];
    setProducts(next);
    saveFpoProducts(next);
    setNewName('');
    setNewFpo('');
    setShowAddForm(false);
    showToast('FPO product added to catalog');
  };

  const handleDeleteCustom = (id: string) => {
    const next = products.filter((p) => p.id !== id);
    setProducts(next);
    saveFpoProducts(next);
    showToast('Custom product removed', 'info');
  };

  const handleShareEstimate = async () => {
    if (orderSummary.totalUnits === 0) return;
    const lines = products
      .filter((p) => (cart[p.id] ?? 0) > 0)
      .map((p) => {
        const q = cart[p.id];
        const unitPrice = useMemberPrice ? p.memberPrice : p.retailPrice;
        return `• ${p.name} (${q} × ${p.unitLabel}) = ${formatINR(q * unitPrice)}`;
      });
    const text = `Farmer Calculator — FPO Order Estimate\n${lines.join('\n')}\nTotal (${orderSummary.totalUnits} units): ${formatINR(orderSummary.subtotal)}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'FPO Order Estimate', text });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast('FPO order estimate copied to clipboard');
    } catch {
      showToast('Estimate ready', 'info');
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search FPO product, oil, millet, district..."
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
          <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-200 cursor-pointer bg-[#DCFCE7]/70 dark:bg-emerald-950/60 px-3 py-2 rounded-xl">
            <input
              type="checkbox"
              checked={useMemberPrice}
              onChange={(e) => setUseMemberPrice(e.target.checked)}
              className="accent-[#15803D] w-4 h-4"
            />
            <span>FPO Member Rate</span>
          </label>
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xs sm:text-sm font-bold"
          >
            <Plus className="w-4 h-4" />
            <span>Add FPO Product</span>
          </button>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCategory(c)}
            className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
              category === c
                ? 'bg-[#15803D] text-white'
                : 'bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-800'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Add Custom FPO Product Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddProduct}
          className="bg-white dark:bg-gray-900 rounded-2xl border border-emerald-200 dark:border-emerald-900 p-4 sm:p-5 space-y-3"
        >
          <h3 className="text-sm font-bold text-gray-900 dark:text-white">
            Add Product to Your FPO Listing
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              placeholder="Product Name (e.g., Red Rice)"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="FPO Name"
              value={newFpo}
              onChange={(e) => setNewFpo(e.target.value)}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="District"
              value={newDistrict}
              onChange={(e) => setNewDistrict(e.target.value)}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm"
            />
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value as FpoCategory)}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm"
            >
              {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Unit (e.g., 5 kg Bag)"
              value={newUnit}
              onChange={(e) => setNewUnit(e.target.value)}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="Retail Price ₹"
              value={newRetail}
              onChange={(e) => setNewRetail(e.target.value)}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="Member Price ₹"
              value={newMember}
              onChange={(e) => setNewMember(e.target.value)}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="Available Units"
              value={newStock}
              onChange={(e) => setNewStock(e.target.value)}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-gray-600 dark:text-gray-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#15803D] text-white text-xs font-bold"
            >
              Save Product
            </button>
          </div>
        </form>
      )}

      {/* Order Estimator Summary Bar */}
      {orderSummary.totalUnits > 0 && (
        <div className="rounded-2xl bg-[#14532D] text-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-3">
            <ShoppingBag className="w-6 h-6 text-[#FDE047] shrink-0" />
            <div>
              <p className="text-sm font-bold">
                Order Estimate: {orderSummary.totalUnits} unit(s) — {formatINR(orderSummary.subtotal)}
              </p>
              {orderSummary.memberSavings > 0 && (
                <p className="text-xs text-emerald-200">
                  FPO Member Savings: {formatINR(orderSummary.memberSavings)}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCart({})}
              className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={handleShareEstimate}
              className="px-3.5 py-1.5 rounded-xl bg-[#FDE047] text-[#14532D] text-xs font-extrabold"
            >
              Share Estimate
            </button>
          </div>
        </div>
      )}

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item) => {
          const qty = cart[item.id] ?? 0;
          const activePrice = useMemberPrice ? item.memberPrice : item.retailPrice;
          return (
            <div
              key={item.id}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300">
                      {item.category}
                    </span>
                    <h3 className="text-base font-bold text-gray-900 dark:text-white mt-1.5">
                      {item.name}
                    </h3>
                  </div>
                  {item.isCustom && (
                    <button
                      type="button"
                      onClick={() => handleDeleteCustom(item.id)}
                      className="p-1.5 rounded-lg text-gray-400 hover:text-red-600"
                      title="Delete custom product"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                  <Store className="w-3.5 h-3.5 text-[#15803D]" />
                  <span>
                    {item.fpoName} • {item.district}
                  </span>
                </p>
                <p className="text-xs text-gray-600 dark:text-gray-300">
                  Pack: <strong>{item.unitLabel}</strong> • Grade: {item.grade} • Stock:{' '}
                  <strong>{item.availableUnits} units</strong>
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-gray-100 dark:border-gray-800">
                <div>
                  <p className="text-lg font-extrabold text-[#15803D] dark:text-emerald-400">
                    {formatINR(activePrice)}
                  </p>
                  {useMemberPrice && item.memberPrice < item.retailPrice && (
                    <p className="text-[11px] text-gray-400 line-through">
                      Retail {formatINR(item.retailPrice)}
                    </p>
                  )}
                </div>

                <div className="inline-flex items-center gap-2 bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
                  <button
                    type="button"
                    onClick={() => adjustQty(item.id, -1)}
                    className="w-7 h-7 rounded-lg bg-white dark:bg-gray-700 font-bold text-sm"
                  >
                    −
                  </button>
                  <span className="w-7 text-center text-sm font-bold">{qty}</span>
                  <button
                    type="button"
                    onClick={() => adjustQty(item.id, 1)}
                    className="w-7 h-7 rounded-lg bg-[#15803D] text-white font-bold text-sm"
                  >
                    +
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
