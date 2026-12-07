import React, { useState } from 'react';
import {
  Download,
  Globe,
  LogIn,
  LogOut,
  Moon,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sun,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { usePwaInstall } from '../hooks/usePwaInstall';
import { LandUnit } from '../types/calculator';
import { maskPhone } from '../utils/authStorage';
import { LAND_UNITS } from '../utils/calculations';
import { InstallAppModal } from './ui/InstallAppModal';
import { LanguageSelector } from './ui/LanguageSelector';
import { CommunitySupportSection } from './settings/CommunitySupportSection';
import { FirebaseConnectCard } from './settings/FirebaseConnectCard';

export const SettingsPage: React.FC = () => {
  const {
    settings,
    dict,
    updateSettings,
    resetAllData,
    savedCalculations,
    generalExpenses,
    cropExpenses,
    showToast,
  } = useApp();

  const { currentUser, openAuthModal, logout } = useAuth();
  const { canNativeInstall, isInstalled, triggerInstall } = usePwaInstall();

  const [confirmClear, setConfirmClear] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);

  const handleExportBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      settings,
      savedCalculations,
      generalExpenses,
      cropExpenses,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `farmer-calculator-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Backup JSON exported');
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
          {dict.navSettings}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {dict.settingsSubtitle}
        </p>
      </div>

      {/* Farmer Account (Google / Mobile OTP + Password) */}
      <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#DCFCE7] dark:bg-emerald-950 text-[#15803D] dark:text-emerald-300 flex items-center justify-center font-extrabold text-sm shrink-0">
              {currentUser ? (
                currentUser.name.slice(0, 2).toUpperCase()
              ) : (
                <ShieldCheck className="w-5 h-5" />
              )}
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900 dark:text-white">
                {currentUser ? currentUser.name : 'Farmer Account'}
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {currentUser
                  ? currentUser.provider === 'google'
                    ? `Google Account • ${currentUser.email}`
                    : `OTP Verified Mobile • ${maskPhone(currentUser.phone)}`
                  : 'Sign in or create an account with Google or Mobile Number + OTP + Password.'}
              </p>
            </div>
          </div>

          {currentUser ? (
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 text-xs sm:text-sm font-bold hover:bg-red-50 dark:hover:bg-red-950/40"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xs sm:text-sm font-bold"
              >
                <LogIn className="w-4 h-4" />
                <span>Login</span>
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('signup')}
                className="px-4 py-2 rounded-xl bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300 text-xs sm:text-sm font-bold"
              >
                Sign Up
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Firebase Cloud Connection */}
      <FirebaseConnectCard />

      {/* Mobile App & Android APK Install */}
      <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#DCFCE7] dark:bg-emerald-950 text-[#15803D] dark:text-emerald-300 flex items-center justify-center shrink-0">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900 dark:text-white">
              Mobile Phone App & Android APK
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {isInstalled
                ? 'Installed and running in standalone mobile mode.'
                : 'Install Farmer Calculator on your Android/iPhone home screen or build an APK.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setInstallModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xs sm:text-sm font-bold shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Install App / APK</span>
        </button>
      </section>

      {/* Choose Language (10 Languages) */}
      <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-4">
        <div className="flex items-start gap-2.5">
          <Globe className="w-5 h-5 text-[#15803D] dark:text-emerald-400 mt-0.5 shrink-0" />
          <div>
            <h2 className="text-base font-bold text-gray-900 dark:text-white">
              {dict.chooseLanguage}
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              {dict.languageDesc}
            </p>
          </div>
        </div>
        <LanguageSelector variant="grid" />
      </section>

      {/* Appearance */}
      <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-4">
        <h2 className="text-base font-bold text-gray-900 dark:text-white">
          Appearance
        </h2>
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
              Color Theme
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Switch between bright daylight mode and comfortable dark mode.
            </p>
          </div>
          <div className="inline-flex rounded-xl bg-gray-100 dark:bg-gray-800 p-1">
            <button
              type="button"
              onClick={() => updateSettings({ theme: 'light' })}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold ${
                settings.theme === 'light'
                  ? 'bg-white text-[#14532D] shadow-xs'
                  : 'text-gray-500'
              }`}
            >
              <Sun className="w-4 h-4" />
              Light
            </button>
            <button
              type="button"
              onClick={() => updateSettings({ theme: 'dark' })}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold ${
                settings.theme === 'dark'
                  ? 'bg-gray-700 text-white shadow-xs'
                  : 'text-gray-500'
              }`}
            >
              <Moon className="w-4 h-4" />
              Dark
            </button>
          </div>
        </div>
      </section>

      {/* Farmer Profile & Defaults */}
      <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-4">
        <h2 className="text-base font-bold text-gray-900 dark:text-white">
          Farm Profile & Default Inputs
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1">
              Farmer Name (Optional)
            </label>
            <input
              type="text"
              value={settings.farmerName}
              onChange={(e) => updateSettings({ farmerName: e.target.value })}
              placeholder="e.g., Murugan, Rajesh"
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1">
              Village / District (Optional)
            </label>
            <input
              type="text"
              value={settings.location}
              onChange={(e) => updateSettings({ location: e.target.value })}
              placeholder="e.g., Thanjavur, Tamil Nadu"
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1">
              Default Diesel Price (₹ / Litre)
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              value={settings.defaultDieselPrice}
              onChange={(e) =>
                updateSettings({
                  defaultDieselPrice: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1">
              Default Land Unit
            </label>
            <select
              value={settings.defaultLandUnit}
              onChange={(e) =>
                updateSettings({ defaultLandUnit: e.target.value as LandUnit })
              }
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm"
            >
              {LAND_UNITS.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold text-gray-800 dark:text-gray-200 mb-1">
              Google Maps Satellite API Key (Optional)
            </label>
            <input
              type="password"
              value={settings.googleMapsApiKey}
              onChange={(e) =>
                updateSettings({ googleMapsApiKey: e.target.value })
              }
              placeholder="Paste Google Maps JavaScript API key for Satellite Land Measurement"
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Stored only in your browser. Used for optional Google Maps Satellite view.
            </p>
          </div>
        </div>

        <label className="flex items-center justify-between pt-2 cursor-pointer">
          <div>
            <span className="text-sm font-semibold text-gray-800 dark:text-gray-200 block">
              Expand Calculation Steps by Default
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              Automatically show step-by-step formulas in calculators.
            </span>
          </div>
          <input
            type="checkbox"
            checked={settings.showCalculationSteps}
            onChange={(e) =>
              updateSettings({ showCalculationSteps: e.target.checked })
            }
            className="w-5 h-5 accent-[#15803D] rounded"
          />
        </label>
      </section>

      {/* Share App with Logo, Rate Us, Support & Feedback */}
      <CommunitySupportSection />

      {/* Data Backup & Reset */}
      <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-4">
        <h2 className="text-base font-bold text-gray-900 dark:text-white">
          Local Storage & Backup
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Currently storing {savedCalculations.length} saved calculations,{' '}
          {generalExpenses.length} general expenses, and {cropExpenses.length} crop
          records in your browser.
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#DCFCE7] hover:bg-emerald-200/80 text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300 text-sm font-bold transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Download JSON Backup</span>
          </button>

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 text-sm font-bold transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Clear All Local Data</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  resetAllData();
                  setConfirmClear(false);
                }}
                className="px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold"
              >
                Confirm Delete All
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-600 dark:text-gray-300"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>

      <InstallAppModal
        open={installModalOpen}
        onClose={() => setInstallModalOpen(false)}
        canNativeInstall={canNativeInstall}
        isInstalled={isInstalled}
        onNativeInstall={triggerInstall}
      />
    </div>
  );
};
