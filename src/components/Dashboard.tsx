import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Clock,
  Lightbulb,
  Search,
  Star,
  Sun,
  Sunrise,
  Sunset,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { CALCULATORS, FARMING_TIPS } from '../data/calculators';
import { CalculatorMeta } from '../types/calculator';
import { formatDateDisplay, getGreetingPeriod, GreetingPeriod } from '../utils/format';
import { ColorfulCalcBadge, FarmPanoramaCard } from './ui/ColorfulIllustrations';
import { CalculatorIcon } from './ui/IconMap';

export const CalculatorCard: React.FC<{
  calc: CalculatorMeta;
}> = ({ calc }) => {
  const { openCalculator, dict } = useApp();
  const title = dict.calcNames[calc.id] ?? calc.name;

  return (
    <button
      type="button"
      onClick={() => openCalculator(calc.id)}
      className="group touch-manipulation select-none text-left bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 shadow-xs hover:border-[#15803D] dark:hover:border-emerald-500 active:scale-[0.98] transition-transform duration-75 cursor-pointer flex items-center gap-3.5"
    >
      <ColorfulCalcBadge id={calc.id} className="w-13 h-13 shrink-0" />
      <h3 className="font-display font-bold text-base sm:text-lg text-gray-900 dark:text-white group-hover:text-[#15803D] dark:group-hover:text-emerald-400 leading-snug">
        {title}
      </h3>
    </button>
  );
};

export const Dashboard: React.FC = () => {
  const {
    settings,
    dict,
    favorites,
    recentCalculators,
    savedCalculations,
    openCalculator,
    navigateTo,
  } = useApp();
  const { currentUser } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [greetingPeriod, setGreetingPeriod] = useState<GreetingPeriod>(() =>
    getGreetingPeriod()
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setGreetingPeriod(getGreetingPeriod());
    }, 60000);
    return () => window.clearInterval(timer);
  }, []);

  const filteredCalculators = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return CALCULATORS;
    return CALCULATORS.filter((c) => {
      const localName = (dict.calcNames[c.id] ?? c.name).toLowerCase();
      const localDesc = (dict.calcDescriptions[c.id] ?? c.description).toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        localName.includes(q) ||
        c.description.toLowerCase().includes(q) ||
        localDesc.includes(q) ||
        c.categoryLabel.toLowerCase().includes(q) ||
        c.keywords.some((k) => k.includes(q))
      );
    });
  }, [searchQuery, dict]);

  const quickAccessCalcs = useMemo(() => {
    const favMetas = CALCULATORS.filter((c) => favorites.includes(c.id));
    return favMetas.length > 0 ? favMetas.slice(0, 4) : CALCULATORS.slice(0, 4);
  }, [favorites]);

  const recentMetas = useMemo(
    () =>
      recentCalculators
        .map((id) => CALCULATORS.find((c) => c.id === id))
        .filter((c): c is CalculatorMeta => Boolean(c)),
    [recentCalculators]
  );

  const displayName = currentUser?.name || settings.farmerName.trim();
  const greetingText = displayName
    ? `${dict[greetingPeriod]}, ${displayName}!`
    : `${dict[greetingPeriod]}!`;

  return (
    <div className="space-y-6">
      {/* Time-based Greeting + Search Bar */}
      <div className="space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#DCFCE7] dark:bg-emerald-950 text-[#15803D] dark:text-emerald-300 flex items-center justify-center shrink-0">
            {greetingPeriod === 'goodMorning' ? (
              <Sunrise className="w-5 h-5 text-[#EAB308]" />
            ) : greetingPeriod === 'goodAfternoon' ? (
              <Sun className="w-5 h-5 text-[#EAB308]" />
            ) : (
              <Sunset className="w-5 h-5 text-amber-500" />
            )}
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            {greetingText}
          </h1>
        </div>

        <div className="relative max-w-2xl">
        <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={dict.searchPlaceholder}
          className="w-full rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-900 dark:text-white pl-12 pr-10 py-3.5 text-sm sm:text-base shadow-xs focus:outline-none focus:border-[#15803D] focus:ring-2 focus:ring-[#15803D]/20"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-gray-400 hover:text-gray-600"
            aria-label="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        </div>
      </div>

      {/* Quick Access (Favorites) */}
      {!searchQuery && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 fill-[#EAB308] text-[#EAB308]" />
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
                {dict.quickAccess}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('calculators')}
              className="text-sm font-semibold text-[#15803D] dark:text-emerald-400 hover:underline"
            >
              {dict.browseAll10}
            </button>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {quickAccessCalcs.map((calc) => (
              <button
                key={calc.id}
                type="button"
                onClick={() => openCalculator(calc.id)}
                className="flex items-center gap-3 p-3.5 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200/80 dark:border-gray-800 hover:border-[#15803D] dark:hover:border-emerald-500 shadow-xs text-left transition-all"
              >
                <div className="w-10 h-10 rounded-xl bg-[#DCFCE7] dark:bg-emerald-950/70 text-[#15803D] dark:text-emerald-300 flex items-center justify-center shrink-0">
                  <CalculatorIcon name={calc.iconName} className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                    {dict.calcShortNames[calc.id] ?? calc.shortName}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {dict.categoryLabels[calc.category] ?? calc.categoryLabel}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Recently Used Calculators */}
      {!searchQuery && recentMetas.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#15803D] dark:text-emerald-400" />
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
              {dict.recentlyUsed}
            </h2>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {recentMetas.map((calc) => (
              <button
                key={calc.id}
                type="button"
                onClick={() => openCalculator(calc.id)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:border-[#15803D] text-sm font-semibold text-gray-800 dark:text-gray-200 shadow-xs transition-all"
              >
                <CalculatorIcon
                  name={calc.iconName}
                  className="w-4 h-4 text-[#15803D] dark:text-emerald-400"
                />
                <span>{dict.calcNames[calc.id] ?? calc.name}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* All 10 Calculators Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
            {searchQuery
              ? `Search Results (${filteredCalculators.length})`
              : dict.all10Calculators}
          </h2>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-sm font-semibold text-[#15803D] dark:text-emerald-400"
            >
              Show all
            </button>
          )}
        </div>

        {filteredCalculators.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 p-8 text-center">
            <p className="font-bold text-gray-800 dark:text-gray-200">
              No calculators matched "{searchQuery}"
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Try searching for tractor, land, JCB, crop, expense, interest, EMI, or SIP.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredCalculators.map((calc) => (
              <CalculatorCard key={calc.id} calc={calc} />
            ))}
            {filteredCalculators.length === 10 && (
              <FarmPanoramaCard
                onOpenSatellite={() => openCalculator('land-measurement')}
                onOpenCrop={() => openCalculator('crop')}
              />
            )}
          </div>
        )}
      </section>

      {/* Saved Calculations Preview + Farming Tips */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Saved Calculations */}
        <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bookmark className="w-5 h-5 text-[#15803D] dark:text-emerald-400" />
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                {dict.savedCalculations}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('saved')}
              className="text-xs font-semibold text-[#15803D] dark:text-emerald-400 hover:underline"
            >
              {dict.viewAll} ({savedCalculations.length})
            </button>
          </div>

          {savedCalculations.length === 0 ? (
            <div className="rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-dashed border-gray-200 dark:border-gray-700 p-6 text-center">
              <Wallet className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                {dict.noSavedYet}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {dict.noSavedHint}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {savedCalculations.slice(0, 4).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openCalculator(item.calculatorId, item)}
                  className="w-full flex items-center justify-between gap-3 p-3 rounded-xl bg-gray-50 hover:bg-[#DCFCE7]/50 dark:bg-gray-800/60 dark:hover:bg-emerald-950/40 border border-gray-100 dark:border-gray-800 text-left transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {item.calculatorName} • {formatDateDisplay(item.updatedAt)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-extrabold text-[#15803D] dark:text-emerald-400">
                      {item.primaryValue}
                    </p>
                    <p className="text-[11px] text-gray-400">{item.primaryLabel}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Farming Tips Section */}
        <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-[#EAB308]" />
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              {dict.smartFarmingTips}
            </h2>
          </div>

          <div className="space-y-3">
            {FARMING_TIPS.map((tip) => (
              <div
                key={tip.id}
                className="p-3.5 rounded-xl bg-[#F8FAF7] dark:bg-gray-800/60 border border-gray-100 dark:border-gray-800"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-gray-900 dark:text-white">
                    {tip.title}
                  </p>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300 shrink-0">
                    {tip.tag}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 mt-1 leading-relaxed">
                  {tip.tip}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
