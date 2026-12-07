import React from 'react';
import { CheckCircle2, ShieldCheck, Smartphone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CALCULATORS } from '../data/calculators';
import { BrandLogo } from './ui/BrandLogo';
import { CalculatorIcon } from './ui/IconMap';

export const AboutAppPage: React.FC = () => {
  const { openCalculator, dict } = useApp();

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="rounded-3xl bg-gradient-to-br from-[#15803D] to-[#14532D] text-white p-6 sm:p-8 shadow-md">
        <div className="flex items-center gap-3">
          <BrandLogo sizeClass="w-13 h-13" />
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              {dict.aboutTitle}
            </h1>
            <p className="text-sm text-emerald-100">
              {dict.aboutSubtitle}
            </p>
          </div>
        </div>
        <p className="text-sm sm:text-base text-emerald-50 mt-4 leading-relaxed">
          Farmer Calculator brings 10 essential agricultural, machinery, land
          measurement, crop profit, and financial calculators together in one clean,
          mobile-friendly web app. Designed with simple English, Indian Rupee (₹)
          formatting, and local Tamil Nadu & pan-India land units so every farmer
          can plan smarter and save money.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-2">
          <Smartphone className="w-6 h-6 text-[#15803D] dark:text-emerald-400" />
          <h2 className="font-bold text-gray-900 dark:text-white">
            Easy Mobile Design
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
            Large touch-friendly inputs, instant results as you type, and one-tap
            sample fills.
          </p>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-2">
          <CheckCircle2 className="w-6 h-6 text-[#15803D] dark:text-emerald-400" />
          <h2 className="font-bold text-gray-900 dark:text-white">
            Indian Units & ₹ Support
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
            Supports Acre, Cent, Hectare, Sq.Ft, Kuzhi, Ground, and Maa along with
            Lakhs/Crores Rupee formatting.
          </p>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-2">
          <ShieldCheck className="w-6 h-6 text-[#15803D] dark:text-emerald-400" />
          <h2 className="font-bold text-gray-900 dark:text-white">
            Private Local Storage
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
            All saved calculations and expense records stay safely on your own
            device without needing any login.
          </p>
        </div>
      </div>

      {/* Quick Reference Guide */}
      <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-3">
        <h2 className="text-base font-bold text-gray-900 dark:text-white">
          Indian & Tamil Nadu Land Unit Reference
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-gray-700 dark:text-gray-300">
          <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/60">
            <strong>1 Acre</strong> = 100 Cents = 43,560 Sq.Ft = 4,840 Sq.Yd
          </div>
          <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/60">
            <strong>1 Hectare</strong> = 2.471 Acres = 247.11 Cents = 10,000 Sq.m
          </div>
          <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/60">
            <strong>1 Cent</strong> = 435.6 Sq.Ft = 40.47 Sq.m
          </div>
          <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/60">
            <strong>1 Kuzhi (TN)</strong> = 144 Sq.Ft • <strong>100 Kuzhi</strong> = 1 Maa
          </div>
          <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/60 sm:col-span-2">
            <strong>1 Ground (TN)</strong> = 2,400 Sq.Ft (18.15 Grounds = 1 Acre)
          </div>
        </div>
      </section>

      {/* Included 10 Modules */}
      <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-3">
        <h2 className="text-base font-bold text-gray-900 dark:text-white">
          All 10 Included Modules
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {CALCULATORS.map((calc, index) => (
            <button
              key={calc.id}
              type="button"
              onClick={() => openCalculator(calc.id)}
              className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-[#DCFCE7]/60 dark:bg-gray-800/60 dark:hover:bg-emerald-950/40 text-left transition-colors"
            >
              <div className="w-9 h-9 rounded-lg bg-[#DCFCE7] dark:bg-emerald-950 text-[#15803D] dark:text-emerald-300 flex items-center justify-center shrink-0">
                <CalculatorIcon name={calc.iconName} className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">
                  {index + 1}. {dict.calcNames[calc.id] ?? calc.name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {dict.categoryLabels[calc.category] ?? calc.categoryLabel}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
