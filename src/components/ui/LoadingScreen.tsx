import React, { useEffect, useState } from 'react';

interface LoadingScreenProps {
  inline?: boolean;
  fadingOut?: boolean;
  durationSeconds?: number;
  onSkip?: () => void;
}

const LOADING_MESSAGES = [
  'Preparing 10 Farm & Finance Calculators...',
  'Loading Tamil Nadu Districts & Village Panchayats...',
  'Setting up Satellite Land Measurement...',
  'Configuring 10 Indian Languages...',
  'Ready for Smart Farming!',
];

export const GreenWheatEmblem: React.FC<{ className?: string }> = ({
  className = 'w-32 h-32',
}) => (
  <svg
    viewBox="0 0 180 180"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <defs>
      <linearGradient
        id="leafGrad"
        x1="25"
        y1="130"
        x2="105"
        y2="65"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0%" stopColor="#15803D" />
        <stop offset="100%" stopColor="#16A34A" />
      </linearGradient>
      <linearGradient
        id="wheatGrad"
        x1="95"
        y1="115"
        x2="145"
        y2="30"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0%" stopColor="#D97706" />
        <stop offset="100%" stopColor="#EAB308" />
      </linearGradient>
    </defs>

    {/* Sweeping Green Leaf Swoosh */}
    <path
      d="M34 134 C66 122 86 98 84 78 C82 65 65 66 56 84 C55 68 68 54 85 57 C103 60 112 78 103 102 C93 128 65 144 34 134 Z"
      fill="url(#leafGrad)"
    />
    {/* Lower Secondary Green Leaf Accent */}
    <path
      d="M46 139 C78 142 104 127 114 108 C100 124 76 135 46 139 Z"
      fill="#15803D"
    />
    {/* Leaf Inner Vein Highlight */}
    <path
      d="M66 71 C74 63 86 63 94 70"
      stroke="#DCFCE7"
      strokeWidth="2.5"
      strokeLinecap="round"
      opacity="0.7"
    />

    {/* Left Taller Golden Paddy / Wheat Stalk */}
    <g>
      <path
        d="M99 101 Q124 80 130 34"
        stroke="url(#wheatGrad)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <ellipse cx="121" cy="70" rx="4.2" ry="7.2" transform="rotate(-22 121 70)" fill="#EAB308" />
      <ellipse cx="131" cy="74" rx="4.2" ry="7.2" transform="rotate(28 131 74)" fill="#D97706" />
      <ellipse cx="123" cy="59" rx="4.2" ry="7.2" transform="rotate(-18 123 59)" fill="#EAB308" />
      <ellipse cx="133" cy="63" rx="4.2" ry="7.2" transform="rotate(25 133 63)" fill="#D97706" />
      <ellipse cx="124" cy="48" rx="4" ry="7" transform="rotate(-14 124 48)" fill="#EAB308" />
      <ellipse cx="134" cy="52" rx="4" ry="7" transform="rotate(22 134 52)" fill="#D97706" />
      <ellipse cx="125" cy="38" rx="3.8" ry="6.6" transform="rotate(-10 125 38)" fill="#EAB308" />
      <ellipse cx="134" cy="41" rx="3.8" ry="6.6" transform="rotate(18 134 41)" fill="#D97706" />
      <ellipse cx="130" cy="27" rx="3.6" ry="7" fill="#EAB308" />
    </g>

    {/* Right Shorter Golden Paddy / Wheat Stalk */}
    <g>
      <path
        d="M98 112 Q132 98 148 56"
        stroke="url(#wheatGrad)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <ellipse cx="132" cy="87" rx="4" ry="6.8" transform="rotate(-8 132 87)" fill="#EAB308" />
      <ellipse cx="141" cy="94" rx="4" ry="6.8" transform="rotate(42 141 94)" fill="#D97706" />
      <ellipse cx="136" cy="77" rx="4" ry="6.8" transform="rotate(-4 136 77)" fill="#EAB308" />
      <ellipse cx="146" cy="84" rx="4" ry="6.8" transform="rotate(38 146 84)" fill="#D97706" />
      <ellipse cx="140" cy="67" rx="3.8" ry="6.5" transform="rotate(0 140 67)" fill="#EAB308" />
      <ellipse cx="149" cy="73" rx="3.8" ry="6.5" transform="rotate(34 149 73)" fill="#D97706" />
      <ellipse cx="144" cy="58" rx="3.6" ry="6.2" transform="rotate(6 144 58)" fill="#EAB308" />
      <ellipse cx="151" cy="63" rx="3.6" ry="6.2" transform="rotate(30 151 63)" fill="#D97706" />
      <ellipse cx="149" cy="49" rx="3.5" ry="6.6" transform="rotate(18 149 49)" fill="#EAB308" />
    </g>
  </svg>
);

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  inline = false,
  fadingOut = false,
  durationSeconds = 25,
  onSkip,
}) => {
  const [elapsedMs, setElapsedMs] = useState(0);

  useEffect(() => {
    if (inline) return;
    const start = Date.now();
    const interval = window.setInterval(() => {
      setElapsedMs(Date.now() - start);
    }, 100);
    return () => window.clearInterval(interval);
  }, [inline]);

  if (inline) {
    return (
      <div className="rounded-2xl bg-white dark:bg-gray-900 border border-gray-200/80 dark:border-gray-800 p-10 flex flex-col items-center justify-center gap-3">
        <div className="animate-pulse">
          <GreenWheatEmblem className="w-24 h-24" />
        </div>
        <p className="text-sm font-bold text-[#14532D] dark:text-emerald-300">
          Loading...
        </p>
      </div>
    );
  }

  const totalMs = durationSeconds * 1000;
  const progress = Math.min(100, Math.round((elapsedMs / totalMs) * 100));
  const remainingSec = Math.max(
    0,
    Math.ceil((totalMs - elapsedMs) / 1000)
  );
  const messageIdx = Math.min(
    LOADING_MESSAGES.length - 1,
    Math.floor((progress / 100) * LOADING_MESSAGES.length)
  );

  return (
    <div
      className={`fixed inset-0 z-[100] bg-white dark:bg-gray-950 flex flex-col items-center justify-center p-6 transition-opacity duration-300 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      role="status"
      aria-label="Loading Farmer Calculator"
    >
      <div className="flex flex-col items-center text-center space-y-5 w-full max-w-xs">
        <div className="relative flex items-center justify-center">
          <div className="absolute w-36 h-36 rounded-full bg-[#DCFCE7]/80 dark:bg-emerald-950/60 animate-ping [animation-duration:2s]" />
          <div className="relative w-36 h-36 rounded-full bg-white dark:bg-gray-900 border border-emerald-100 dark:border-emerald-900 shadow-lg flex items-center justify-center">
            <GreenWheatEmblem className="w-28 h-28" />
          </div>
        </div>

        <div className="space-y-1">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#14532D] dark:text-emerald-400 tracking-tight">
            Farmer Calculator
          </h1>
          <p className="text-xs sm:text-sm font-medium text-gray-500 dark:text-gray-400">
            {LOADING_MESSAGES[messageIdx]}
          </p>
        </div>

        {/* Live 25-Second Progress Bar */}
        <div className="w-full space-y-2">
          <div className="w-full h-2 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#15803D] via-[#22C55E] to-[#EAB308] transition-[width] duration-150 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-xs font-semibold text-gray-500 dark:text-gray-400">
            <span>{progress}%</span>
            <span>{remainingSec}s remaining</span>
          </div>
        </div>

        {onSkip && (
          <button
            type="button"
            onClick={onSkip}
            className="mt-1 px-4 py-1.5 rounded-full border border-gray-200 dark:border-gray-700 text-xs font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            Skip →
          </button>
        )}
      </div>
    </div>
  );
};
