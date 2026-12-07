import React, { useMemo, useState } from 'react';
import {
  Calculator,
  ExternalLink,
  Info,
  MapPin,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  calculateMarketRevenue,
  INITIAL_MARKET_PRICES,
  MarketCommodityCategory,
  MarketPriceItem,
} from '../../data/agriServicesData';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/format';

const MARKET_CATEGORIES: Array<'All' | MarketCommodityCategory> = [
  'All',
  'Cereals & Pulses',
  'Spices & Oilseeds',
  'Vegetables',
  'Cash Crops',
];

const BANANA_ITEM: MarketPriceItem = {
  id: 'mkt-banana',
  commodity: 'Banana (Poovan / Karpooravalli)',
  variety: 'Bunch Wholesale Grade',
  category: 'Cash Crops',
  marketName: 'Trichy / Theni Banana Auction Center',
  district: 'Tiruchirappalli',
  minPerQuintal: 2100,
  modalPerQuintal: 2650,
  maxPerQuintal: 3200,
  changePct: 0,
  arrivalTonnes: 86,
};

const REFERENCE_BENCHMARKS: MarketPriceItem[] = [
  ...INITIAL_MARKET_PRICES,
  BANANA_ITEM,
];

const OGD_RESOURCE_ID = '9ef84268-d588-465a-a308-a864a43d0070';
const OGD_KEY_STORAGE = 'fc_data_gov_api_key_v1';

export const MarketPriceView: React.FC = () => {
  const { showToast } = useApp();
  const [category, setCategory] = useState<'All' | MarketCommodityCategory>('All');
  const [query, setQuery] = useState('');
  const [districtFilter, setDistrictFilter] = useState('All');
  const [unitMode, setUnitMode] = useState<'quintal' | 'kg'>('quintal');
  const [selectedId, setSelectedId] = useState(REFERENCE_BENCHMARKS[0].id);
  const [qtyQuintals, setQtyQuintals] = useState('15');

  const [apiKeyInput, setApiKeyInput] = useState<string>(() => {
    const envKey = import.meta.env.VITE_DATA_GOV_API_KEY;
    if (envKey) return envKey;
    try {
      return window.localStorage.getItem(OGD_KEY_STORAGE) ?? '';
    } catch {
      return '';
    }
  });
  const [liveRows, setLiveRows] = useState<MarketPriceItem[]>([]);
  const [loadingLive, setLoadingLive] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [liveError, setLiveError] = useState<string | null>(null);

  const usingLiveFeed = liveRows.length > 0;
  const activeDataset = usingLiveFeed ? liveRows : REFERENCE_BENCHMARKS;

  const districts = useMemo(
    () => ['All', ...Array.from(new Set(activeDataset.map((m) => m.district))).sort()],
    [activeDataset]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activeDataset.filter((m) => {
      if (category !== 'All' && m.category !== category) return false;
      if (districtFilter !== 'All' && m.district !== districtFilter) return false;
      if (!q) return true;
      return (
        m.commodity.toLowerCase().includes(q) ||
        m.variety.toLowerCase().includes(q) ||
        m.marketName.toLowerCase().includes(q) ||
        m.district.toLowerCase().includes(q)
      );
    });
  }, [activeDataset, category, districtFilter, query]);

  const selectedCommodity =
    activeDataset.find((m) => m.id === selectedId) ?? activeDataset[0];
  const qtyVal = Math.max(0, Number(qtyQuintals) || 0);
  const revenue = calculateMarketRevenue(selectedCommodity.modalPerQuintal, qtyVal);

  const priceSpreadChartData = useMemo(
    () => [
      { band: 'Minimum ₹/qtl', price: selectedCommodity.minPerQuintal },
      { band: 'Modal ₹/qtl', price: selectedCommodity.modalPerQuintal },
      { band: 'Maximum ₹/qtl', price: selectedCommodity.maxPerQuintal },
    ],
    [selectedCommodity]
  );

  const displayRate = (perQuintal: number) =>
    unitMode === 'quintal'
      ? formatINR(perQuintal)
      : formatINR(Math.round((perQuintal / 100) * 100) / 100, true);

  const fetchLiveAgmarknet = async () => {
    const key = apiKeyInput.trim();
    if (!key) {
      showToast('Enter your free data.gov.in API key to fetch live Agmarknet prices', 'info');
      return;
    }
    try {
      window.localStorage.setItem(OGD_KEY_STORAGE, key);
    } catch {
      // ignore
    }

    setLoadingLive(true);
    setLiveError(null);
    try {
      const url = `https://api.data.gov.in/resource/${OGD_RESOURCE_ID}?api-key=${encodeURIComponent(
        key
      )}&format=json&limit=40&filters[state]=Tamil%20Nadu`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const records = Array.isArray(json.records) ? json.records : [];
      if (records.length === 0) {
        setLiveError('Agmarknet returned 0 Tamil Nadu records right now.');
        return;
      }

      const mapped: MarketPriceItem[] = records.map(
        (r: Record<string, string>, idx: number) => {
          const minP = Number(r.min_price) || 0;
          const modalP = Number(r.modal_price) || minP;
          const maxP = Number(r.max_price) || modalP;
          return {
            id: `ogd-${idx}-${r.market ?? 'mkt'}`,
            commodity: r.commodity || 'Commodity',
            variety: r.variety || r.grade || 'Standard',
            category: 'Cereals & Pulses',
            marketName: r.market || 'Regulated Market',
            district: r.district || 'Tamil Nadu',
            minPerQuintal: minP,
            modalPerQuintal: modalP,
            maxPerQuintal: maxP,
            changePct: 0,
            arrivalTonnes: 0,
          };
        }
      );

      setLiveRows(mapped);
      setSelectedId(mapped[0].id);
      setLastSyncedAt(
        new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
      );
      showToast(`Loaded ${mapped.length} live Agmarknet market records`);
    } catch {
      setLiveError(
        'Could not reach Agmarknet (data.gov.in) — check API key or network connectivity.'
      );
    } finally {
      setLoadingLive(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Verified Govt Source & Live API Connector */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Info className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                    usingLiveFeed
                      ? 'bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-300'
                  }`}
                >
                  {usingLiveFeed
                    ? `Live Agmarknet Govt API (${lastSyncedAt})`
                    : 'Reference Benchmark & MSP Dataset (Not Live Mandi Feed)'}
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                No fake live numbers are generated. Connect a free Open Government Data (data.gov.in) Agmarknet API key for real daily arrivals, or verify directly on official portals.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <a
              href="https://agmarknet.gov.in/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 text-xs font-bold"
            >
              <span>Agmarknet.gov.in</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://www.enam.gov.in/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-[#14532D] dark:text-emerald-300 text-xs font-bold"
            >
              <span>e-NAM Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="password"
            value={apiKeyInput}
            onChange={(e) => setApiKeyInput(e.target.value)}
            placeholder="Optional data.gov.in Agmarknet API key for live Tamil Nadu Mandi prices"
            className="flex-1 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-xs sm:text-sm"
          />
          <button
            type="button"
            onClick={() => void fetchLiveAgmarknet()}
            disabled={loadingLive}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#15803D] text-white text-xs sm:text-sm font-bold"
          >
            <RefreshCw className={`w-4 h-4 ${loadingLive ? 'animate-spin' : ''}`} />
            <span>{loadingLive ? 'Loading...' : 'Fetch Live Govt Rates'}</span>
          </button>
          {usingLiveFeed && (
            <button
              type="button"
              onClick={() => {
                setLiveRows([]);
                setSelectedId(REFERENCE_BENCHMARKS[0].id);
              }}
              className="px-3 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 text-xs font-semibold"
            >
              Use Benchmark
            </button>
          )}
        </div>
        {liveError && <p className="text-xs font-semibold text-red-600">{liveError}</p>}
      </div>

      {/* Revenue Estimator + Min/Modal/Max Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-gradient-to-br from-[#14532D] via-[#15803D] to-emerald-700 text-white p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-[#FDE047]" />
            <h2 className="text-base sm:text-lg font-bold">
              Mandi Harvest Revenue Calculator
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-emerald-100 mb-1">
                Commodity
              </label>
              <select
                value={selectedCommodity.id}
                onChange={(e) => setSelectedId(e.target.value)}
                className="w-full rounded-xl bg-white text-gray-900 font-semibold text-sm px-3 py-2"
              >
                {activeDataset.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.commodity} ({m.district})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-emerald-100 mb-1">
                Quantity (Quintals, 1 qtl = 100 kg)
              </label>
              <input
                type="number"
                min="0.5"
                step="0.5"
                value={qtyQuintals}
                onChange={(e) => setQtyQuintals(e.target.value)}
                className="w-full rounded-xl bg-white text-gray-900 font-bold text-sm px-3 py-2"
              />
            </div>
          </div>

          <div className="rounded-xl bg-white/15 px-4 py-3 flex items-center justify-between">
            <div>
              <p className="text-[11px] text-emerald-100">
                Est. Gross Value @ Modal Rate
              </p>
              <p className="text-2xl font-extrabold text-[#FDE047]">
                {formatINR(revenue.grossRevenue)}
              </p>
            </div>
            <div className="text-right text-xs text-emerald-100">
              <p>{formatINR(revenue.perKgRate, true)} / kg</p>
              <p>{(qtyVal * 100).toLocaleString('en-IN')} kg</p>
            </div>
          </div>
        </div>

        {/* Min / Modal / Max Price Range Chart */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white">
              Price Spread: {selectedCommodity.commodity}
            </h3>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {selectedCommodity.district}
            </span>
          </div>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priceSpreadChartData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="band" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val: number) => formatINR(val)} />
                <Bar dataKey="price" fill="#15803D" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Filters & Unit Switch */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-1 gap-2 flex-wrap">
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Paddy, Coconut, Banana, Maize, Mandi..."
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

            <select
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-xs sm:text-sm font-semibold"
            >
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d === 'All' ? 'All Districts' : d}
                </option>
              ))}
            </select>
          </div>

          <div className="inline-flex rounded-xl bg-gray-100 dark:bg-gray-800 p-1 self-start">
            <button
              type="button"
              onClick={() => setUnitMode('quintal')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                unitMode === 'quintal'
                  ? 'bg-[#15803D] text-white'
                  : 'text-gray-600 dark:text-gray-300'
              }`}
            >
              ₹ / Quintal
            </button>
            <button
              type="button"
              onClick={() => setUnitMode('kg')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                unitMode === 'kg'
                  ? 'bg-[#15803D] text-white'
                  : 'text-gray-600 dark:text-gray-300'
              }`}
            >
              ₹ / kg
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {MARKET_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                category === c
                  ? 'bg-[#15803D] text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Market Rate Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item) => (
          <div
            key={item.id}
            onClick={() => setSelectedId(item.id)}
            className={`cursor-pointer bg-white dark:bg-gray-900 rounded-2xl border p-4 space-y-3 transition-colors ${
              selectedCommodity.id === item.id
                ? 'border-[#15803D] ring-1 ring-[#15803D]/30'
                : 'border-gray-200/80 dark:border-gray-800 hover:border-[#15803D]/60'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300">
                  {usingLiveFeed ? 'Live Mandi' : 'Reference Rate'}
                </span>
                <h3 className="text-base font-bold text-gray-900 dark:text-white mt-1.5">
                  {item.commodity}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400">{item.variety}</p>
              </div>
              <span className="text-xs font-bold text-gray-500 dark:text-gray-400">
                {item.district}
              </span>
            </div>

            <p className="text-xs text-gray-600 dark:text-gray-300 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#15803D] shrink-0" />
              <span>{item.marketName}</span>
            </p>

            <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#F8FAF7] dark:bg-gray-800/70 p-2.5 text-center">
              <div>
                <p className="text-[10px] uppercase text-gray-500 dark:text-gray-400">Min</p>
                <p className="text-xs sm:text-sm font-bold text-gray-800 dark:text-gray-200">
                  {displayRate(item.minPerQuintal)}
                </p>
              </div>
              <div className="border-x border-gray-200 dark:border-gray-700">
                <p className="text-[10px] uppercase font-bold text-[#15803D] dark:text-emerald-400">
                  Modal
                </p>
                <p className="text-sm sm:text-base font-extrabold text-[#15803D] dark:text-emerald-400">
                  {displayRate(item.modalPerQuintal)}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase text-gray-500 dark:text-gray-400">Max</p>
                <p className="text-xs sm:text-sm font-bold text-gray-800 dark:text-gray-200">
                  {displayRate(item.maxPerQuintal)}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
