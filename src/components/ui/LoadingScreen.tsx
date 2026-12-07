import React from 'react';

interface LoadingScreenProps {
  inline?: boolean;
  fadingOut?: boolean;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  inline = false,
  fadingOut = false,
}) => {
  if (inline) {
    return (
      <div className="rounded-2xl bg-white dark:bg-gray-900 border border-gray-200/80 dark:border-gray-800 p-8 flex flex-col items-center justify-center gap-3">
        <img
          src="/loading-tractor.png"
          alt="Loading Farmer Calculator"
          className="w-48 h-auto object-contain dark:invert animate-pulse"
        />
        <p className="text-sm font-bold text-[#14532D] dark:text-emerald-300">
          Loading...
        </p>
      </div>
    );
  }

  return (
    <div
      className={`fixed inset-0 z-[100] bg-white dark:bg-gray-950 flex flex-col items-center justify-center p-6 overflow-hidden transition-opacity duration-300 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      role="status"
      aria-label="Loading Farmer Calculator"
    >
      {/* Subtle Background Watermark */}
      <img
        src="/loading-tractor.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute w-[540px] max-w-[95vw] opacity-[0.07] dark:opacity-[0.05] dark:invert"
      />

      {/* Clean Tractor Loading Format (without filling bar) */}
      <div className="relative z-10 flex flex-col items-center text-center space-y-5 w-full max-w-md">
        <div className="w-60 sm:w-72 flex items-center justify-center">
          <img
            src="/loading-tractor.png"
            alt="Tractor ploughing field"
            className="w-full h-auto object-contain dark:invert drop-shadow-xs animate-[bounce_1s_ease-in-out_infinite]"
            loading="eager"
          />
        </div>

        <div className="space-y-1.5">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#14532D] dark:text-emerald-400 tracking-tight">
            Farmer Calculator
          </h1>
          <p className="text-xs sm:text-sm font-medium text-gray-500 dark:text-gray-400">
            Loading Smart Indian Farm Toolkit...
          </p>
        </div>

        {/* Subtle 3-dot pulse indicator */}
        <div className="flex items-center gap-2 pt-1" aria-hidden="true">
          <span className="w-2.5 h-2.5 rounded-full bg-[#15803D] animate-bounce [animation-delay:-0.3s]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E] animate-bounce [animation-delay:-0.15s]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#EAB308] animate-bounce" />
        </div>
      </div>
    </div>
  );
};
