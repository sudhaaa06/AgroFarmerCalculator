import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Calendar,
  Clock,
  CloudSunRain,
  FileText,
  LandPlot,
  Lightbulb,
  Search,
  Star,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { AGRI_SERVICES } from '../data/agriServicesData';
import { CALCULATORS, FARMING_TIPS } from '../data/calculators';
import { CalculatorMeta } from '../types/calculator';
import { formatDateDisplay, formatINR, getGreetingPeriod, getTodayISO, GreetingPeriod } from '../utils/format';
import { AgriBadgeIcon } from './agri/AgriBadgeIcon';
import { ColorfulCalcBadge, FarmPanoramaCard } from './ui/ColorfulIllustrations';
import { CalculatorIcon } from './ui/IconMap';
import { VoiceAssistantButton } from './voice/VoiceAssistantButton';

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
    landRecords,
    harvestRecords,
    cropExpenses,
    generalExpenses,
    cropCalendarTasks,
    openCalculator,
    openAgriService,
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

  const filteredAgriServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return AGRI_SERVICES;
    return AGRI_SERVICES.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.subtitle.toLowerCase().includes(q) ||
        s.keywords.some((k) => k.includes(q))
    );
  }, [searchQuery]);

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
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white dark:bg-gray-900 border border-emerald-200/80 dark:border-emerald-800 shadow-xs p-1 flex items-center justify-center shrink-0 overflow-hidden">
            <img
              src="/morning-farm.png"
              alt="Farm Greeting"
              className="w-full h-full object-contain"
              loading="eager"
            />
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            {greetingText}
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 max-w-3xl">
          <div className="relative flex-1">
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
          <VoiceAssistantButton onVoiceSearchQuery={(q) => setSearchQuery(q)} />
        </div>
      </div>

      {/* Smart Farming Analytics & Quick Access Strip */}
      {!searchQuery && (
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => openAgriService('farm-management')}
            className="text-left bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-3.5 hover:border-[#15803D] transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>Tracked Farm Land</span>
              <LandPlot className="w-4 h-4 text-[#15803D]" />
            </div>
            <p className="text-lg font-extrabold text-gray-900 dark:text-white mt-1">
              {landRecords.reduce((s, r) => s + r.areaAcres, 0).toFixed(2)} ac
            </p>
            <p className="text-[11px] text-gray-400">{landRecords.length} plot(s) saved</p>
          </button>

          <button
            type="button"
            onClick={() => openAgriService('farm-management')}
            className="text-left bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-3.5 hover:border-[#15803D] transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>Farm Net P&amp;L</span>
              <TrendingUp className="w-4 h-4 text-[#15803D]" />
            </div>
            {(() => {
              const inc =
                harvestRecords.reduce((s, h) => s + h.grossIncome, 0) ||
                cropExpenses.reduce((s, c) => s + c.expectedIncome, 0);
              const exp =
                (harvestRecords.reduce((s, h) => s + h.totalExpense, 0) ||
                  cropExpenses.reduce((s, c) => s + c.totalExpense, 0)) +
                generalExpenses.reduce((s, e) => s + e.amount, 0);
              const net = inc - exp;
              return (
                <>
                  <p
                    className={`text-lg font-extrabold mt-1 ${
                      net >= 0 ? 'text-[#15803D] dark:text-emerald-400' : 'text-red-600'
                    }`}
                  >
                    {formatINR(net)}
                  </p>
                  <p className="text-[11px] text-gray-400">View P&amp;L analytics</p>
                </>
              );
            })()}
          </button>

          <button
            type="button"
            onClick={() => openAgriService('crop-calendar')}
            className="text-left bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-3.5 hover:border-[#15803D] transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>Crop Reminders</span>
              <Calendar className="w-4 h-4 text-indigo-600" />
            </div>
            <p className="text-lg font-extrabold text-gray-900 dark:text-white mt-1">
              {cropCalendarTasks.filter((t) => !t.completed).length} Pending
            </p>
            <p className="text-[11px] text-gray-400">
              {cropCalendarTasks.filter((t) => !t.completed && t.dueDate <= getTodayISO()).length} due today
            </p>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => openAgriService('weather-advisory')}
              className="flex flex-col items-center justify-center p-2.5 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-900 text-sky-800 dark:text-sky-200 hover:border-sky-400"
            >
              <CloudSunRain className="w-5 h-5 mb-1" />
              <span className="text-xs font-bold">Weather</span>
            </button>
            <button
              type="button"
              onClick={() => openAgriService('pdf-reports')}
              className="flex flex-col items-center justify-center p-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-[#14532D] dark:text-emerald-200 hover:border-emerald-500"
            >
              <FileText className="w-5 h-5 mb-1" />
              <span className="text-xs font-bold">PDF Report</span>
            </button>
          </div>
        </section>
      )}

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

        {filteredCalculators.length === 0 && filteredAgriServices.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 p-8 text-center">
            <p className="font-bold text-gray-800 dark:text-gray-200">
              No calculators or agri services matched "{searchQuery}"
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Try searching for tractor, land, JCB, crop, FPO, organic, fertilizer, seed, market, or weather.
            </p>
          </div>
        ) : filteredCalculators.length > 0 ? (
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
        ) : null}
      </section>

      {/* Agri Services & Market Hub (7 Options) */}
      {filteredAgriServices.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">
                Smart Farming &amp; Agri Hub
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                Weather, Mandi prices, Crop disease AI, Farm management, Crop calendar, Govt schemes, Machinery, FPO &amp; PDF reports
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('agri-hub')}
              className="text-sm font-semibold text-[#15803D] dark:text-emerald-400 hover:underline shrink-0"
            >
              View All ({AGRI_SERVICES.length})
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
            {filteredAgriServices.map((svc) => (
              <button
                key={svc.id}
                type="button"
                onClick={() => openAgriService(svc.id)}
                className="group touch-manipulation select-none text-left bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 shadow-xs hover:border-[#15803D] dark:hover:border-emerald-500 active:scale-[0.98] transition-all flex items-start gap-3"
              >
                <AgriBadgeIcon id={svc.id} className="w-11 h-11" iconClassName="w-5 h-5" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <h3 className="font-display font-bold text-sm sm:text-base text-gray-900 dark:text-white group-hover:text-[#15803D] dark:group-hover:text-emerald-400 truncate">
                      {svc.title}
                    </h3>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300 shrink-0">
                      {svc.badge}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                    {svc.subtitle}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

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
