import React, { useMemo, useState } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { AGRI_SERVICES } from '../../data/agriServicesData';
import { CropCalendarPage } from '../smart/CropCalendarPage';
import { CropDiseaseAssistant } from '../smart/CropDiseaseAssistant';
import { FarmManagementPage } from '../smart/FarmManagementPage';
import { GovernmentSchemesPage } from '../smart/GovernmentSchemesPage';
import { MachineryMarketplacePage } from '../smart/MachineryMarketplacePage';
import { PdfReportsCenter } from '../smart/PdfReportsCenter';
import { WaterFertilizerCalculator } from '../smart/WaterFertilizerCalculator';
import { AgriBadgeIcon } from './AgriBadgeIcon';
import { AgriNewsView } from './AgriNewsView';
import { FertilizerStockView } from './FertilizerStockView';
import { FpoProductsView } from './FpoProductsView';
import { MarketPriceView } from './MarketPriceView';
import { OrganicProductsView } from './OrganicProductsView';
import { SeedStockView } from './SeedStockView';
import { WeatherAdvisoryView } from './WeatherAdvisoryView';

export const AgriServicesHub: React.FC = () => {
  const { activeAgriService, openAgriService, closeAgriService } = useApp();
  const [query, setQuery] = useState('');

  const filteredServices = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return AGRI_SERVICES;
    return AGRI_SERVICES.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.subtitle.toLowerCase().includes(q) ||
        s.keywords.some((k) => k.includes(q))
    );
  }, [query]);

  if (activeAgriService) {
    const activeMeta = AGRI_SERVICES.find((s) => s.id === activeAgriService)!;

    return (
      <div className="space-y-5">
        {/* Module Header + Back */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={closeAgriService}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:border-[#15803D] text-xs sm:text-sm font-bold text-gray-700 dark:text-gray-200"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All Hub</span>
            </button>

            <div className="flex items-center gap-2.5">
              <AgriBadgeIcon id={activeMeta.id} className="w-10 h-10" iconClassName="w-5 h-5" />
              <div>
                <h1 className="text-lg sm:text-2xl font-extrabold text-gray-900 dark:text-white leading-tight">
                  {activeMeta.title}
                </h1>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {activeMeta.subtitle}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Option Switcher Strip */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {AGRI_SERVICES.map((svc) => (
            <button
              key={svc.id}
              type="button"
              onClick={() => openAgriService(svc.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                svc.id === activeAgriService
                  ? 'bg-[#15803D] text-white'
                  : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:border-[#15803D]'
              }`}
            >
              {svc.shortTitle}
            </button>
          ))}
        </div>

        {activeAgriService === 'fpo-products' && <FpoProductsView />}
        {activeAgriService === 'agri-news' && <AgriNewsView />}
        {activeAgriService === 'organic-products' && <OrganicProductsView />}
        {activeAgriService === 'fertilizer-stock' && <FertilizerStockView />}
        {activeAgriService === 'seed-stock' && <SeedStockView />}
        {activeAgriService === 'market-price' && <MarketPriceView />}
        {activeAgriService === 'weather-advisory' && <WeatherAdvisoryView />}
        {activeAgriService === 'crop-disease' && <CropDiseaseAssistant />}
        {activeAgriService === 'farm-management' && <FarmManagementPage />}
        {activeAgriService === 'water-fertilizer' && <WaterFertilizerCalculator />}
        {activeAgriService === 'crop-calendar' && <CropCalendarPage />}
        {activeAgriService === 'gov-schemes' && <GovernmentSchemesPage />}
        {activeAgriService === 'machinery-market' && <MachineryMarketplacePage />}
        {activeAgriService === 'pdf-reports' && <PdfReportsCenter />}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
            Smart Farming &amp; Agri Hub
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Weather, Mandi prices, Crop disease assistant, Farm records, Crop calendar, Govt schemes, Machinery hire, FPO products &amp; PDF reports.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter smart tools..."
            className="w-full rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 pl-10 pr-8 py-2 text-sm focus:outline-none focus:border-[#15803D]"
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
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredServices.map((svc) => (
          <button
            key={svc.id}
            type="button"
            onClick={() => openAgriService(svc.id)}
            className="group touch-manipulation text-left bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 shadow-xs hover:border-[#15803D] dark:hover:border-emerald-500 active:scale-[0.99] transition-all flex items-start gap-3.5"
          >
            <AgriBadgeIcon id={svc.id} className="w-13 h-13" iconClassName="w-6 h-6" />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display font-bold text-base text-gray-900 dark:text-white group-hover:text-[#15803D] dark:group-hover:text-emerald-400 truncate">
                  {svc.title}
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300 shrink-0">
                  {svc.badge}
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                {svc.subtitle}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
