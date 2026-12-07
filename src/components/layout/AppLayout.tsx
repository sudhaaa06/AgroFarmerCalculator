import React, { useState } from 'react';
import {
  Bookmark,
  Calculator,
  Download,
  History,
  Home,
  Info,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Settings,
  Sun,
  UserCheck,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { usePwaInstall } from '../../hooks/usePwaInstall';
import { NavPage } from '../../types/calculator';
import { maskPhone } from '../../utils/authStorage';
import { BrandLogo } from '../ui/BrandLogo';
import { InstallAppModal } from '../ui/InstallAppModal';
import { LanguageSelector } from '../ui/LanguageSelector';

const NAV_ITEMS: Array<{
  id: NavPage;
  labelKey: 'navHome' | 'navCalculators' | 'navSaved' | 'navExpenses' | 'navSettings' | 'navAbout';
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'home', labelKey: 'navHome', icon: Home },
  { id: 'calculators', labelKey: 'navCalculators', icon: Calculator },
  { id: 'saved', labelKey: 'navSaved', icon: Bookmark },
  { id: 'expenses', labelKey: 'navExpenses', icon: History },
  { id: 'settings', labelKey: 'navSettings', icon: Settings },
  { id: 'about', labelKey: 'navAbout', icon: Info },
];

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    activePage,
    activeCalculator,
    navigateTo,
    settings,
    dict,
    updateSettings,
    savedCalculations,
    generalExpenses,
    cropExpenses,
    toast,
  } = useApp();

  const { currentUser, openAuthModal, logout } = useAuth();
  const { canNativeInstall, isInstalled, triggerInstall } = usePwaInstall();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);

  const toggleTheme = () => {
    updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' });
  };

  const totalExpenseEntries = generalExpenses.length + cropExpenses.length;

  const handleNavClick = (page: NavPage) => {
    navigateTo(page);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F8FAF7] dark:bg-gray-950 text-[#1F2937] dark:text-gray-100 transition-colors duration-200 flex">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-72 lg:fixed lg:inset-y-0 bg-white dark:bg-gray-900 border-r border-gray-200/80 dark:border-gray-800 z-30">
        {/* Brand Header */}
        <div className="p-5 border-b border-gray-100 dark:border-gray-800 flex items-center gap-3">
          <BrandLogo sizeClass="w-11 h-11" />
          <div>
            <p className="font-display font-extrabold text-lg text-[#14532D] dark:text-emerald-400 leading-tight">
              {dict.appName}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {dict.appTagline}
            </p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              activeCalculator === null && activePage === item.id;
            const badgeCount =
              item.id === 'saved'
                ? savedCalculations.length
                : item.id === 'expenses'
                  ? totalExpenseEntries
                  : 0;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950/70 dark:text-emerald-300 shadow-xs'
                    : 'text-gray-600 hover:bg-gray-100/80 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`w-5 h-5 ${
                      isActive ? 'text-[#15803D] dark:text-emerald-400' : ''
                    }`}
                  />
                  <span>{dict[item.labelKey]}</span>
                </span>
                {badgeCount > 0 && (
                  <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-[#15803D]/15 text-[#14532D] dark:bg-emerald-900 dark:text-emerald-200">
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-gray-100 dark:border-gray-800 space-y-2.5">
          {/* Farmer Account Status / Login & Sign Up */}
          {currentUser ? (
            <div className="rounded-xl bg-[#F8FAF7] dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 p-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full bg-[#15803D] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {currentUser.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-gray-900 dark:text-white truncate flex items-center gap-1">
                    <span>{currentUser.name}</span>
                    <UserCheck className="w-3 h-3 text-[#15803D] shrink-0" />
                  </p>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                    {currentUser.provider === 'google'
                      ? currentUser.email
                      : maskPhone(currentUser.phone)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={logout}
                className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                title="Logout"
                aria-label="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="inline-flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-bold transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Login</span>
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('signup')}
                className="inline-flex items-center justify-center py-2 px-2.5 rounded-xl bg-[#DCFCE7] hover:bg-emerald-200/80 text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300 text-xs font-bold transition-colors"
              >
                Sign Up
              </button>
            </div>
          )}

          <LanguageSelector variant="compact" />

          {!isInstalled && (
            <button
              type="button"
              onClick={() => setInstallModalOpen(true)}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#DCFCE7]/80 hover:bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950/70 dark:text-emerald-300 text-sm font-bold transition-colors"
            >
              <span className="flex items-center gap-2.5">
                <Download className="w-4 h-4 text-[#15803D] dark:text-emerald-400" />
                <span>Install Mobile / APK</span>
              </span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#15803D] text-white">
                App
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-gray-100/80 hover:bg-gray-200/70 dark:bg-gray-800 dark:hover:bg-gray-700 text-sm font-semibold transition-colors"
          >
            <span className="flex items-center gap-2.5">
              {settings.theme === 'dark' ? (
                <Sun className="w-4 h-4 text-[#EAB308]" />
              ) : (
                <Moon className="w-4 h-4 text-gray-600" />
              )}
              <span>{settings.theme === 'dark' ? dict.lightMode : dict.darkMode}</span>
            </span>
            <span className="text-xs px-2 py-0.5 rounded-md bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700">
              {settings.theme === 'dark' ? 'On' : 'Off'}
            </span>
          </button>

          <div className="rounded-xl bg-[#DCFCE7]/60 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-900 p-3">
            <p className="text-xs font-bold text-[#14532D] dark:text-emerald-300">
              {dict.offlineReady}
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
              {dict.offlineDesc}
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-72 flex flex-col min-w-0">
        {/* Mobile/Tablet Top Bar */}
        <header className="no-print lg:hidden sticky top-0 z-30 bg-white dark:bg-gray-900 border-b border-gray-200/80 dark:border-gray-800 px-3.5 py-2.5 flex items-center justify-between">
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-2 text-left min-w-0"
          >
            <BrandLogo sizeClass="w-9 h-9" />
            <div className="min-w-0">
              <p className="font-display font-bold text-sm sm:text-base text-[#14532D] dark:text-emerald-400 leading-none truncate">
                {dict.appName}
              </p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 truncate">
                {dict.appTagline}
              </p>
            </div>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            {!isInstalled && (
              <button
                type="button"
                onClick={() => setInstallModalOpen(true)}
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-xl bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300 text-xs font-bold"
                title="Install Mobile App / APK"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">App</span>
              </button>
            )}
            {currentUser ? (
              <button
                type="button"
                onClick={() => navigateTo('settings')}
                className="w-8 h-8 rounded-xl bg-[#15803D] text-white text-xs font-bold flex items-center justify-center"
                title={`Signed in as ${currentUser.name}`}
              >
                {currentUser.name.slice(0, 2).toUpperCase()}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#15803D] text-white text-xs font-bold"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Login</span>
              </button>
            )}
            <LanguageSelector variant="pill" />
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200"
              aria-label="Toggle dark mode"
            >
              {settings.theme === 'dark' ? (
                <Sun className="w-5 h-5 text-[#EAB308]" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Mobile Drawer Menu (all 6 links) */}
        {mobileMenuOpen && (
          <div className="no-print lg:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex justify-end">
            <div className="w-72 max-w-[85vw] bg-white dark:bg-gray-900 h-full p-5 flex flex-col justify-between shadow-2xl">
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800">
                  <span className="font-display font-bold text-lg text-[#14532D] dark:text-emerald-400">
                    {dict.menu}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                    aria-label="Close menu"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <nav className="space-y-1.5">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive =
                      activeCalculator === null && activePage === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNavClick(item.id)}
                        className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold ${
                          isActive
                            ? 'bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300'
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                        <span>{dict[item.labelKey]}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>
              <div className="space-y-2.5">
                {!isInstalled && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setInstallModalOpen(true);
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300 text-sm font-bold"
                  >
                    <Download className="w-4 h-4" />
                    <span>Install Mobile App / APK</span>
                  </button>
                )}
                {currentUser ? (
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-red-200 text-red-600 text-sm font-bold"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Logout ({currentUser.name})</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openAuthModal('login');
                    }}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#15803D] text-white text-sm font-bold"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Login / Sign Up</span>
                  </button>
                )}
                <p className="text-xs text-gray-400 text-center">
                  Farmer Calculator v1.0
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Main Scrollable Container */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 pb-24 lg:pb-10">
          {children}
        </main>

        {/* Mobile Bottom Navigation */}
        <nav
          className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 px-1 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] grid grid-cols-5"
          aria-label="Mobile bottom navigation"
        >
          {NAV_ITEMS.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const isActive =
              activeCalculator === null && activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors ${
                  isActive
                    ? 'text-[#15803D] dark:text-emerald-400 font-bold'
                    : 'text-gray-500 dark:text-gray-400 font-medium'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] mt-0.5 truncate max-w-full px-1">
                  {dict[item.labelKey]}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="no-print fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 max-w-sm">
          <div
            className={`px-4 py-3 rounded-xl shadow-lg text-sm font-semibold flex items-center gap-2.5 border ${
              toast.type === 'error'
                ? 'bg-red-600 text-white border-red-700'
                : toast.type === 'info'
                  ? 'bg-gray-900 text-white border-gray-800 dark:bg-gray-800'
                  : 'bg-[#14532D] text-white border-[#15803D]'
            }`}
          >
            <span>{toast.message}</span>
          </div>
        </div>
      )}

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
