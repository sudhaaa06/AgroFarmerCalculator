import React from 'react';
import { CalculatorId } from '../../types/calculator';

interface ArtworkProps {
  id: CalculatorId;
  className?: string;
}

const CARD_PALETTES: Record<
  CalculatorId,
  { bg: string; ring: string; accentText: string }
> = {
  tractor: {
    bg: 'from-emerald-100 via-lime-50 to-amber-100 dark:from-emerald-950 dark:via-emerald-900/60 dark:to-amber-950/60',
    ring: 'ring-emerald-200/80 dark:ring-emerald-800',
    accentText: 'text-emerald-700 dark:text-emerald-300',
  },
  'land-measurement': {
    bg: 'from-sky-100 via-emerald-50 to-teal-100 dark:from-sky-950 dark:via-emerald-950/70 dark:to-teal-950/60',
    ring: 'ring-sky-200/80 dark:ring-sky-800',
    accentText: 'text-sky-700 dark:text-sky-300',
  },
  jcb: {
    bg: 'from-amber-100 via-yellow-50 to-orange-100 dark:from-amber-950 dark:via-yellow-950/60 dark:to-orange-950/60',
    ring: 'ring-amber-200/80 dark:ring-amber-800',
    accentText: 'text-amber-700 dark:text-amber-300',
  },
  'tractor-area': {
    bg: 'from-lime-100 via-green-50 to-emerald-100 dark:from-lime-950 dark:via-green-950/60 dark:to-emerald-950/60',
    ring: 'ring-lime-200/80 dark:ring-lime-800',
    accentText: 'text-lime-700 dark:text-lime-300',
  },
  'general-expenses': {
    bg: 'from-teal-100 via-emerald-50 to-cyan-100 dark:from-teal-950 dark:via-emerald-950/60 dark:to-cyan-950/60',
    ring: 'ring-teal-200/80 dark:ring-teal-800',
    accentText: 'text-teal-700 dark:text-teal-300',
  },
  crop: {
    bg: 'from-green-100 via-lime-50 to-yellow-100 dark:from-green-950 dark:via-lime-950/60 dark:to-yellow-950/60',
    ring: 'ring-green-200/80 dark:ring-green-800',
    accentText: 'text-green-700 dark:text-green-300',
  },
  'crop-expenses': {
    bg: 'from-orange-100 via-amber-50 to-emerald-100 dark:from-orange-950 dark:via-amber-950/60 dark:to-emerald-950/60',
    ring: 'ring-orange-200/80 dark:ring-orange-800',
    accentText: 'text-orange-700 dark:text-orange-300',
  },
  interest: {
    bg: 'from-indigo-100 via-sky-50 to-amber-100 dark:from-indigo-950 dark:via-sky-950/60 dark:to-amber-950/60',
    ring: 'ring-indigo-200/80 dark:ring-indigo-800',
    accentText: 'text-indigo-700 dark:text-indigo-300',
  },
  emi: {
    bg: 'from-blue-100 via-indigo-50 to-emerald-100 dark:from-blue-950 dark:via-indigo-950/60 dark:to-emerald-950/60',
    ring: 'ring-blue-200/80 dark:ring-blue-800',
    accentText: 'text-blue-700 dark:text-blue-300',
  },
  sip: {
    bg: 'from-emerald-100 via-teal-50 to-amber-100 dark:from-emerald-950 dark:via-teal-950/60 dark:to-amber-950/60',
    ring: 'ring-emerald-200/80 dark:ring-emerald-800',
    accentText: 'text-emerald-700 dark:text-emerald-300',
  },
};

export const ColorfulCalcBadge: React.FC<ArtworkProps> = ({
  id,
  className = 'w-13 h-13',
}) => {
  const palette = CARD_PALETTES[id];

  return (
    <div
      className={`${className} rounded-2xl bg-gradient-to-br ${palette.bg} ring-1 ${palette.ring} flex items-center justify-center shadow-xs shrink-0 overflow-hidden`}
    >
      <svg viewBox="0 0 48 48" className="w-9 h-9" fill="none">
        {id === 'tractor' && (
          <>
            <rect x="10" y="16" width="14" height="12" rx="2.5" fill="#DC2626" />
            <rect x="20" y="20" width="15" height="8" rx="2" fill="#EF4444" />
            <rect x="12" y="18" width="7" height="5" rx="1" fill="#BAE6FD" />
            <rect x="30" y="14" width="2.5" height="6" rx="1" fill="#475569" />
            <circle cx="15" cy="31" r="7" fill="#1E293B" />
            <circle cx="15" cy="31" r="3.2" fill="#FACC15" />
            <circle cx="33" cy="32" r="4.5" fill="#1E293B" />
            <circle cx="33" cy="32" r="2" fill="#FACC15" />
            <path d="M5 38H43" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" />
          </>
        )}

        {id === 'land-measurement' && (
          <>
            <rect x="7" y="12" width="34" height="24" rx="4" fill="#4ADE80" />
            <path d="M7 24H41M24 12V36" stroke="#DCFCE7" strokeWidth="2" strokeDasharray="3 2" />
            <path d="M7 30C14 26 20 34 41 28V36H7V30Z" fill="#38BDF8" opacity="0.7" />
            <path
              d="M24 7C19.6 7 16 10.5 16 15C16 20.6 24 28 24 28C24 28 32 20.6 32 15C32 10.5 28.4 7 24 7Z"
              fill="#EF4444"
            />
            <circle cx="24" cy="15" r="3" fill="#FEF08A" />
          </>
        )}

        {id === 'jcb' && (
          <>
            <rect x="8" y="22" width="16" height="10" rx="2.5" fill="#F59E0B" />
            <rect x="11" y="14" width="10" height="8" rx="1.5" fill="#FBBF24" />
            <rect x="13" y="16" width="6" height="4.5" rx="0.8" fill="#BAE6FD" />
            <path
              d="M24 24L33 14L40 23"
              stroke="#D97706"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path d="M37 22L43 24L39 29L35 26Z" fill="#475569" />
            <rect x="7" y="31" width="18" height="6" rx="3" fill="#1E293B" />
            <circle cx="11" cy="34" r="1.5" fill="#FDE047" />
            <circle cx="21" cy="34" r="1.5" fill="#FDE047" />
          </>
        )}

        {id === 'tractor-area' && (
          <>
            <rect x="8" y="10" width="32" height="28" rx="4" fill="#86EFAC" stroke="#15803D" strokeWidth="2" />
            <rect x="8" y="10" width="20" height="28" rx="2" fill="#22C55E" opacity="0.65" />
            <path d="M13 14V34M18 14V34M23 14V34" stroke="#14532D" strokeWidth="1.8" strokeLinecap="round" />
            <rect x="29" y="17" width="8" height="6" rx="1.5" fill="#EAB308" />
            <circle cx="33" cy="28" r="3" fill="#EF4444" />
          </>
        )}

        {id === 'general-expenses' && (
          <>
            <rect x="7" y="14" width="32" height="22" rx="4.5" fill="#0F766E" />
            <rect x="7" y="11" width="26" height="6" rx="2" fill="#14B8A6" />
            <rect x="27" y="21" width="14" height="8" rx="2.5" fill="#FACC15" />
            <circle cx="32" cy="25" r="1.8" fill="#78350F" />
            <circle cx="17" cy="25" r="5" fill="#DCFCE7" />
            <text x="14.5" y="28" fontSize="9" fontWeight="bold" fill="#14532D">
              ₹
            </text>
          </>
        )}

        {id === 'crop' && (
          <>
            <circle cx="36" cy="12" r="5" fill="#FACC15" />
            <path d="M8 37C14 33 34 33 40 37" stroke="#92400E" strokeWidth="3" strokeLinecap="round" />
            <path d="M24 34V17" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
            <path d="M24 25C17 25 13 20 14 14C20 14 24 18 24 25Z" fill="#22C55E" />
            <path d="M24 22C31 22 35 17 34 11C28 11 24 15 24 22Z" fill="#4ADE80" />
            <circle cx="24" cy="14" r="3" fill="#EAB308" />
          </>
        )}

        {id === 'crop-expenses' && (
          <>
            <rect x="11" y="9" width="26" height="31" rx="3.5" fill="#FFFBEB" stroke="#D97706" strokeWidth="2" />
            <rect x="18" y="6" width="12" height="5" rx="2" fill="#F59E0B" />
            <path d="M16 18H32M16 24H28M16 30H25" stroke="#15803D" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="32" cy="31" r="6" fill="#22C55E" />
            <path d="M29.5 31L31.2 32.8L34.8 29.2" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}

        {id === 'interest' && (
          <>
            <circle cx="24" cy="24" r="16" fill="#E0E7FF" stroke="#4F46E5" strokeWidth="2" />
            <circle cx="18" cy="18" r="3.5" fill="#F59E0B" />
            <circle cx="30" cy="30" r="3.5" fill="#10B981" />
            <path d="M30 16L18 32" stroke="#4338CA" strokeWidth="3" strokeLinecap="round" />
          </>
        )}

        {id === 'emi' && (
          <>
            <path d="M24 8L8 17H40L24 8Z" fill="#1D4ED8" />
            <rect x="11" y="18" width="4" height="14" rx="1" fill="#60A5FA" />
            <rect x="22" y="18" width="4" height="14" rx="1" fill="#60A5FA" />
            <rect x="33" y="18" width="4" height="14" rx="1" fill="#60A5FA" />
            <rect x="8" y="33" width="32" height="5" rx="1.5" fill="#1E3A8A" />
            <circle cx="35" cy="32" r="6" fill="#FACC15" stroke="#FFFFFF" strokeWidth="1.5" />
            <text x="32.7" y="35" fontSize="8" fontWeight="bold" fill="#78350F">
              ₹
            </text>
          </>
        )}

        {id === 'sip' && (
          <>
            <rect x="10" y="27" width="6" height="11" rx="1.5" fill="#34D399" />
            <rect x="21" y="21" width="6" height="17" rx="1.5" fill="#10B981" />
            <rect x="32" y="13" width="6" height="25" rx="1.5" fill="#059669" />
            <path
              d="M11 21L21 15L29 17L37 8"
              stroke="#EAB308"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="37" cy="8" r="2.5" fill="#F59E0B" />
          </>
        )}
      </svg>
    </div>
  );
};

interface FarmPanoramaCardProps {
  onOpenSatellite: () => void;
  onOpenCrop: () => void;
}

export const FarmPanoramaCard: React.FC<FarmPanoramaCardProps> = ({
  onOpenSatellite,
  onOpenCrop,
}) => {
  return (
    <div className="sm:col-span-2 xl:col-span-2 relative overflow-hidden rounded-2xl border border-emerald-200/90 dark:border-emerald-800/70 bg-gradient-to-br from-sky-100 via-emerald-50 to-amber-50 dark:from-emerald-950 dark:via-gray-900 dark:to-amber-950/40 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      {/* Colorful Scenic Indian Farm SVG Background */}
      <svg
        viewBox="0 0 640 220"
        className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none opacity-95 dark:opacity-55"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="farmSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#BAE6FD" />
            <stop offset="65%" stopColor="#FEF9C3" />
            <stop offset="100%" stopColor="#DCFCE7" />
          </linearGradient>
          <linearGradient id="hill1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4ADE80" />
            <stop offset="100%" stopColor="#16A34A" />
          </linearGradient>
          <linearGradient id="hill2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#86EFAC" />
            <stop offset="100%" stopColor="#15803D" />
          </linearGradient>
        </defs>

        <rect width="640" height="220" fill="url(#farmSky)" />

        {/* Rising Golden Sun */}
        <circle cx="520" cy="56" r="34" fill="#FDE047" opacity="0.55" />
        <circle cx="520" cy="56" r="23" fill="#FACC15" />

        {/* Soft Clouds */}
        <ellipse cx="410" cy="48" rx="34" ry="12" fill="#FFFFFF" opacity="0.75" />
        <ellipse cx="435" cy="44" rx="22" ry="10" fill="#FFFFFF" opacity="0.8" />

        {/* Distant Hills & Green Paddy Fields */}
        <path
          d="M0 148 Q160 104 340 138 T640 124 L640 220 L0 220 Z"
          fill="url(#hill2)"
          opacity="0.7"
        />
        <path
          d="M0 165 Q210 132 420 164 T640 152 L640 220 L0 220 Z"
          fill="url(#hill1)"
        />
        {/* Golden Harvest Field Strip */}
        <path
          d="M270 184 Q450 158 640 184 L640 220 L270 220 Z"
          fill="#EAB308"
          opacity="0.55"
        />
        {/* Irrigation Canal */}
        <path
          d="M360 220 Q425 186 520 176"
          stroke="#38BDF8"
          strokeWidth="12"
          strokeLinecap="round"
          opacity="0.7"
          fill="none"
        />

        {/* Coconut Palm Tree */}
        <path
          d="M578 164 Q572 118 584 88"
          stroke="#78350F"
          strokeWidth="6"
          strokeLinecap="round"
          fill="none"
        />
        <path d="M584 88 Q558 76 544 92" stroke="#15803D" strokeWidth="4.5" strokeLinecap="round" fill="none" />
        <path d="M584 88 Q562 96 550 112" stroke="#16A34A" strokeWidth="4" strokeLinecap="round" fill="none" />
        <path d="M584 88 Q610 74 624 90" stroke="#15803D" strokeWidth="4.5" strokeLinecap="round" fill="none" />
        <path d="M584 88 Q606 96 616 112" stroke="#16A34A" strokeWidth="4" strokeLinecap="round" fill="none" />
        <path d="M584 88 Q584 66 594 58" stroke="#22C55E" strokeWidth="4" strokeLinecap="round" fill="none" />

        {/* Colorful Mini Tractor on the Field */}
        <g transform="translate(432, 134)">
          <rect x="0" y="8" width="22" height="17" rx="3" fill="#DC2626" />
          <rect x="16" y="13" width="20" height="12" rx="2.5" fill="#EF4444" />
          <rect x="4" y="10" width="10" height="7" rx="1.5" fill="#BAE6FD" />
          <rect x="30" y="5" width="3.5" height="8" rx="1" fill="#334155" />
          <circle cx="9" cy="28" r="9.5" fill="#1E293B" />
          <circle cx="9" cy="28" r="4.2" fill="#FACC15" />
          <circle cx="32" cy="30" r="6" fill="#1E293B" />
          <circle cx="32" cy="30" r="2.6" fill="#FACC15" />
        </g>
      </svg>

      {/* Foreground Content */}
      <div className="relative z-10 max-w-md space-y-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/85 dark:bg-gray-900/85 text-[#14532D] dark:text-emerald-300 shadow-xs">
          🌾 Smart Indian Farming
        </span>
        <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#14532D] dark:text-white leading-snug">
          Measure Fields from Satellite & Plan Every Crop Season
        </h3>
        <p className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-200">
          Jump straight into Tamil Nadu HD Satellite mapping or estimate crop yield
          and profits in one tap.
        </p>
      </div>

      <div className="relative z-10 flex flex-wrap gap-2.5 mt-4">
        <button
          type="button"
          onClick={onOpenSatellite}
          className="px-4 py-2 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors"
        >
          Open Land & Satellite Map →
        </button>
        <button
          type="button"
          onClick={onOpenCrop}
          className="px-4 py-2 rounded-xl bg-white/90 hover:bg-white dark:bg-gray-900/90 text-[#14532D] dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs sm:text-sm font-bold shadow-xs transition-colors"
        >
          Estimate Crop Income
        </button>
      </div>
    </div>
  );
};
