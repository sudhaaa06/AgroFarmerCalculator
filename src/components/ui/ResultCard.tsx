import React from 'react';

interface ResultStatProps {
  label: string;
  value: string;
  subtext?: string;
  highlight?: 'green' | 'yellow' | 'red' | 'neutral';
}

export const ResultStat: React.FC<ResultStatProps> = ({
  label,
  value,
  subtext,
  highlight = 'neutral',
}) => {
  const styles = {
    green:
      'bg-[#DCFCE7]/70 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800/70',
    yellow:
      'bg-amber-50 border-amber-200 dark:bg-amber-950/30 dark:border-amber-800/60',
    red: 'bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-800/60',
    neutral:
      'bg-gray-50/90 border-gray-200/80 dark:bg-gray-800/60 dark:border-gray-700/80',
  }[highlight];

  const valStyles = {
    green: 'text-[#14532D] dark:text-emerald-300',
    yellow: 'text-amber-800 dark:text-amber-300',
    red: 'text-red-700 dark:text-red-300',
    neutral: 'text-gray-900 dark:text-white',
  }[highlight];

  return (
    <div className={`rounded-xl border p-3.5 ${styles}`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
        {label}
      </p>
      <p className={`text-lg sm:text-xl font-bold mt-1 break-words ${valStyles}`}>
        {value}
      </p>
      {subtext && (
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{subtext}</p>
      )}
    </div>
  );
};

interface HeroResultProps {
  label: string;
  value: string;
  subtitle?: string;
  variant?: 'green' | 'red' | 'amber';
}

export const HeroResult: React.FC<HeroResultProps> = ({
  label,
  value,
  subtitle,
  variant = 'green',
}) => {
  const bg = {
    green: 'from-[#15803D] to-[#14532D] text-white',
    red: 'from-red-600 to-red-800 text-white',
    amber: 'from-amber-500 to-amber-700 text-white',
  }[variant];

  return (
    <div className={`rounded-2xl bg-gradient-to-br ${bg} p-5 shadow-md`}>
      <p className="text-xs font-semibold uppercase tracking-wider text-white/80">
        {label}
      </p>
      <p className="text-3xl sm:text-4xl font-extrabold mt-1.5 tracking-tight">
        {value}
      </p>
      {subtitle && <p className="text-sm text-white/85 mt-1.5">{subtitle}</p>}
    </div>
  );
};

export const EmptyResultState: React.FC<{
  title?: string;
  message: string;
}> = ({ title = 'Enter values to calculate', message }) => (
  <div className="rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 bg-gray-50/70 dark:bg-gray-800/40 p-8 text-center">
    <p className="text-base font-bold text-gray-800 dark:text-gray-200">{title}</p>
    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{message}</p>
  </div>
);
