import React from 'react';
import { AlertCircle } from 'lucide-react';

interface FormFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: 'number' | 'text' | 'date';
  placeholder?: string;
  hint?: string;
  error?: string | null;
  prefix?: string;
  suffix?: string;
  step?: string;
  min?: string;
  required?: boolean;
  rightElement?: React.ReactNode;
}

export const FormField: React.FC<FormFieldProps> = ({
  id,
  label,
  value,
  onChange,
  type = 'number',
  placeholder,
  hint,
  error,
  prefix,
  suffix,
  step = 'any',
  min = '0',
  required = false,
  rightElement,
}) => {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="block text-sm font-semibold text-gray-800 dark:text-gray-200"
        >
          {label}
          {required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
        {rightElement}
      </div>

      <div
        className={`relative flex items-center rounded-xl border transition-all bg-white dark:bg-gray-900/80 ${
          error
            ? 'border-red-500 ring-2 ring-red-500/15'
            : 'border-gray-200 dark:border-gray-700 focus-within:border-[#15803D] focus-within:ring-2 focus-within:ring-[#15803D]/20'
        }`}
      >
        {prefix && (
          <span className="pl-3.5 pr-1 text-sm font-semibold text-gray-500 dark:text-gray-400 select-none">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          step={type === 'number' ? step : undefined}
          min={type === 'number' ? min : undefined}
          inputMode={type === 'number' ? 'decimal' : undefined}
          className={`w-full bg-transparent py-2.5 text-base font-medium text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500 focus:outline-none ${
            prefix ? 'pl-1.5' : 'pl-3.5'
          } ${suffix ? 'pr-2' : 'pr-3.5'}`}
        />
        {suffix && (
          <span className="pr-3.5 pl-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 select-none shrink-0">
            {suffix}
          </span>
        )}
      </div>

      {error ? (
        <p className="flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p className="text-xs text-gray-500 dark:text-gray-400">{hint}</p>
      ) : null}
    </div>
  );
};
