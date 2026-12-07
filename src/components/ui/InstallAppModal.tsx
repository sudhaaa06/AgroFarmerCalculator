import React, { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Smartphone,
  Terminal,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BrandLogo } from './BrandLogo';

interface InstallAppModalProps {
  open: boolean;
  onClose: () => void;
  canNativeInstall: boolean;
  isInstalled: boolean;
  onNativeInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
}

export const InstallAppModal: React.FC<InstallAppModalProps> = ({
  open,
  onClose,
  canNativeInstall,
  isInstalled,
  onNativeInstall,
}) => {
  const { showToast } = useApp();
  const [tab, setTab] = useState<'mobile' | 'apk'>('mobile');

  if (!open) return null;

  const currentUrl =
    typeof window !== 'undefined' ? window.location.origin : '';

  const handleInstallClick = async () => {
    const result = await onNativeInstall();
    if (result === 'accepted') {
      showToast('Farmer Calculator is installing on your device!');
      onClose();
    } else if (result === 'unavailable') {
      showToast(
        'Tap your browser menu (⋮ or Share) → "Install app" / "Add to Home screen"',
        'info'
      );
    }
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('Mobile app link copied!');
    } catch {
      showToast('Copy failed', 'error');
    }
  };

  return (
    <div className="no-print fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-800 w-full max-w-md shadow-2xl overflow-hidden my-auto">
        <div className="bg-gradient-to-r from-[#15803D] to-[#14532D] px-5 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BrandLogo sizeClass="w-10 h-10" />
            <div>
              <h2 className="font-display font-bold text-base leading-tight">
                Install Farmer Calculator App
              </h2>
              <p className="text-xs text-emerald-100">
                Fast, Offline-Ready Mobile & Android APK
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
            aria-label="Close install modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Switcher */}
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-gray-100 dark:bg-gray-800">
            <button
              type="button"
              onClick={() => setTab('mobile')}
              className={`py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors ${
                tab === 'mobile'
                  ? 'bg-white dark:bg-gray-900 text-[#15803D] dark:text-emerald-400 shadow-xs'
                  : 'text-gray-600 dark:text-gray-300'
              }`}
            >
              1-Tap Mobile Install
            </button>
            <button
              type="button"
              onClick={() => setTab('apk')}
              className={`py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors ${
                tab === 'apk'
                  ? 'bg-white dark:bg-gray-900 text-[#15803D] dark:text-emerald-400 shadow-xs'
                  : 'text-gray-600 dark:text-gray-300'
              }`}
            >
              Android APK Guide
            </button>
          </div>

          {tab === 'mobile' ? (
            <div className="space-y-4">
              {isInstalled ? (
                <div className="rounded-2xl bg-[#DCFCE7] dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 p-4 flex items-center gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#15803D] shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-[#14532D] dark:text-emerald-300">
                      App Already Installed!
                    </p>
                    <p className="text-xs text-gray-700 dark:text-gray-300">
                      Farmer Calculator is running in standalone mobile app mode.
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  {canNativeInstall && (
                    <button
                      type="button"
                      onClick={handleInstallClick}
                      className="w-full py-3 px-4 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-sm font-bold shadow-sm flex items-center justify-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      <span>Install App Now (Android WebAPK)</span>
                    </button>
                  )}

                  <div className="rounded-2xl bg-[#F8FAF7] dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 p-4 space-y-2.5 text-xs sm:text-sm">
                    <p className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-[#15803D]" />
                      <span>Install on Android Phone (Chrome):</span>
                    </p>
                    <ol className="list-decimal list-inside space-y-1 text-gray-600 dark:text-gray-300">
                      <li>Open this link in Google Chrome on your mobile phone.</li>
                      <li>
                        Tap the <strong>⋮ Menu</strong> (top right) and select{' '}
                        <strong>&ldquo;Install app&rdquo;</strong> or{' '}
                        <strong>&ldquo;Add to Home screen&rdquo;</strong>.
                      </li>
                      <li>
                        Android installs it as a full-screen offline-ready app with
                        your Farmer Calculator logo!
                      </li>
                    </ol>
                  </div>

                  <div className="rounded-2xl bg-[#F8FAF7] dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 p-4 space-y-2 text-xs sm:text-sm">
                    <p className="font-bold text-gray-900 dark:text-white">
                      Install on iPhone (Safari):
                    </p>
                    <p className="text-gray-600 dark:text-gray-300">
                      Tap the <strong>Share</strong> icon (bottom bar) →{' '}
                      <strong>&ldquo;Add to Home Screen&rdquo;</strong>.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={currentUrl}
                      className="flex-1 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-xs font-mono text-gray-700 dark:text-gray-200"
                    />
                    <button
                      type="button"
                      onClick={handleCopyUrl}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300 text-xs font-bold shrink-0"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Link</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-3 text-xs sm:text-sm">
              <div className="rounded-2xl bg-[#F8FAF7] dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 p-4 space-y-2">
                <p className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-[#15803D]" />
                  <span>Build Standalone Android `.apk` (Capacitor)</span>
                </p>
                <p className="text-gray-600 dark:text-gray-300">
                  A <code className="px-1 py-0.5 rounded bg-gray-200 dark:bg-gray-700">capacitor.config.ts</code> file
                  is pre-configured in this project. On a machine with Android Studio /
                  Java JDK installed, run:
                </p>
                <pre className="p-3 rounded-xl bg-gray-900 text-emerald-300 text-[11px] overflow-x-auto leading-relaxed">
{`npm install @capacitor/core @capacitor/cli @capacitor/android
npm run build
npx cap add android
npx cap sync android
cd android && ./gradlew assembleDebug`}
                </pre>
                <p className="text-gray-600 dark:text-gray-300">
                  Or host the built web app on HTTPS / Firebase Hosting and use{' '}
                  <strong>Chrome Install (WebAPK)</strong> or{' '}
                  <strong>PWABuilder</strong> to package a signed Play Store / APK file
                  in 1 click.
                </p>
              </div>

              <a
                href="https://www.pwabuilder.com/"
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xs sm:text-sm font-bold"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Open PWABuilder (Web URL → Android APK)</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
