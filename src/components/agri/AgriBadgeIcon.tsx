import React from 'react';
import {
  Calendar,
  Camera,
  CloudSunRain,
  Droplets,
  FileText,
  Landmark,
  LandPlot,
  Leaf,
  Newspaper,
  PackageCheck,
  Sprout,
  Store,
  Tractor,
  TrendingUp,
} from 'lucide-react';
import { AgriServiceId } from '../../types/calculator';
import { AGRI_SERVICES } from '../../data/agriServicesData';

const ICON_MAP: Record<AgriServiceId, React.FC<{ className?: string }>> = {
  'fpo-products': Store,
  'agri-news': Newspaper,
  'organic-products': Leaf,
  'fertilizer-stock': PackageCheck,
  'seed-stock': Sprout,
  'market-price': TrendingUp,
  'weather-advisory': CloudSunRain,
  'crop-disease': Camera,
  'farm-management': LandPlot,
  'water-fertilizer': Droplets,
  'crop-calendar': Calendar,
  'gov-schemes': Landmark,
  'machinery-market': Tractor,
  'pdf-reports': FileText,
};

export const AgriBadgeIcon: React.FC<{
  id: AgriServiceId;
  className?: string;
  iconClassName?: string;
}> = ({ id, className = 'w-12 h-12', iconClassName = 'w-6 h-6' }) => {
  const meta = AGRI_SERVICES.find((s) => s.id === id);
  const Icon = ICON_MAP[id];

  return (
    <div
      className={`${className} rounded-2xl bg-gradient-to-br ${
        meta?.accentBg ?? 'from-emerald-100 to-lime-100'
      } border border-black/5 dark:border-white/10 flex items-center justify-center shrink-0 shadow-xs`}
    >
      <Icon
        className={`${iconClassName} ${
          meta?.accentText ?? 'text-emerald-700 dark:text-emerald-300'
        }`}
      />
    </div>
  );
};
