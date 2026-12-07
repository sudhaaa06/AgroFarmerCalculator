import React, { useState } from 'react';
import { Check, ChevronDown, Globe, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LANGUAGES } from '../../i18n/translations';
import { LanguageCode } from '../../types/calculator';

interface LanguageSelectorProps {
  variant?: 'compact' | 'pill' | 'grid';
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  variant = 'compact',
}) => {
  const { settings, setLanguage, dict, showToast } = useApp();
  const [modalOpen, setModalOpen] = useState(false);

  const currentLang =
    LANGUAGES.find((l) => l.code === settings.language) ?? LANGUAGES[0];

  const handleSelect = (code: LanguageCode, nativeName: string) => {
    setLanguage(code);
    setModalOpen(false);
    showToast(`Language changed to ${nativeName}`);
  };

  if (variant === 'grid') {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {LANGUAGES.map((lang) => {
          const isSelected = lang.code === settings.language;
          return (
            <button
              key={lang.code}
              type="button"
              onClick={() => handleSelect(lang.code, lang.nativeName)}
              className={`relative text-left p-3 rounded-xl border transition-all ${
                isSelected
                  ? 'bg-[#DCFCE7] border-[#15803D] text-[#14532D] dark:bg-emerald-950/70 dark:border-emerald-500 dark:text-emerald-200 shadow-xs'
                  : 'bg-gray-50/80 dark:bg-gray-800/60 border-gray-200 dark:border-gray-700 hover:border-[#15803D]/60 text-gray-800 dark:text-gray-200'
              }`}
            >
              {isSelected && (
                <Check className="w-4 h-4 text-[#15803D] dark:text-emerald-400 absolute top-2.5 right-2.5" />
              )}
              <p className="text-base font-bold leading-tight pr-5">
                {lang.nativeName}
              </p>
              <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 mt-1">
                {lang.name}
              </p>
              <p className="text-[11px] text-gray-400 dark:text-gray-500 truncate">
                {lang.region}
              </p>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <>
      {variant === 'pill' ? (
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200 text-xs font-bold"
          aria-label={dict.chooseLanguage}
          title={dict.chooseLanguage}
        >
          <Globe className="w-4 h-4 text-[#15803D] dark:text-emerald-400" />
          <span>{currentLang.nativeName}</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-gray-100/80 hover:bg-gray-200/70 dark:bg-gray-800 dark:hover:bg-gray-700 text-sm font-semibold transition-colors"
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <Globe className="w-4 h-4 text-[#15803D] dark:text-emerald-400 shrink-0" />
            <span className="truncate">{currentLang.nativeName}</span>
          </span>
          <span className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 shrink-0">
            <span>{currentLang.name}</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </span>
        </button>
      )}

      {modalOpen && (
        <div className="no-print fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 w-full max-w-lg p-5 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <Globe className="w-5 h-5 text-[#15803D] dark:text-emerald-400" />
                  <span>{dict.chooseLanguage}</span>
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  {dict.languageDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                aria-label="Close language modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {LANGUAGES.map((lang) => {
                const isSelected = lang.code === settings.language;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => handleSelect(lang.code, lang.nativeName)}
                    className={`relative flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                      isSelected
                        ? 'bg-[#DCFCE7] border-[#15803D] text-[#14532D] dark:bg-emerald-950/70 dark:border-emerald-500 dark:text-emerald-200'
                        : 'bg-gray-50 dark:bg-gray-800/60 border-gray-200 dark:border-gray-700 hover:border-[#15803D] text-gray-800 dark:text-gray-200'
                    }`}
                  >
                    <div>
                      <p className="text-base font-bold leading-tight">
                        {lang.nativeName}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {lang.name} • {lang.region}
                      </p>
                    </div>
                    {isSelected && (
                      <Check className="w-4 h-4 text-[#15803D] dark:text-emerald-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
