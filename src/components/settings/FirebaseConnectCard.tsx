import React, { useState } from 'react';
import { CheckCircle2, Cloud, CloudOff, Flame, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  FirebaseWebConfig,
  getActiveFirebaseConfig,
  saveFirebaseWebConfig,
} from '../../lib/firebase';

function parseConfigInput(rawText: string): FirebaseWebConfig | null {
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  // Try strict JSON first
  try {
    const obj = JSON.parse(trimmed) as Partial<FirebaseWebConfig>;
    if (obj.apiKey && obj.projectId && obj.appId) {
      return {
        apiKey: obj.apiKey,
        authDomain: obj.authDomain || `${obj.projectId}.firebaseapp.com`,
        projectId: obj.projectId,
        storageBucket: obj.storageBucket || `${obj.projectId}.appspot.com`,
        messagingSenderId: obj.messagingSenderId || '',
        appId: obj.appId,
      };
    }
  } catch {
    // Try extracting JS object literal keys from Firebase Console snippet
  }

  const extract = (key: string): string => {
    const match = trimmed.match(
      new RegExp(`${key}\\s*:\\s*["']([^"']+)["']`, 'i')
    );
    return match?.[1]?.trim() ?? '';
  };

  const apiKey = extract('apiKey');
  const projectId = extract('projectId');
  const appId = extract('appId');
  if (!apiKey || !projectId || !appId) return null;

  return {
    apiKey,
    authDomain: extract('authDomain') || `${projectId}.firebaseapp.com`,
    projectId,
    storageBucket: extract('storageBucket') || `${projectId}.appspot.com`,
    messagingSenderId: extract('messagingSenderId'),
    appId,
  };
}

export const FirebaseConnectCard: React.FC = () => {
  const { showToast } = useApp();
  const activeConfig = getActiveFirebaseConfig();

  const [expanded, setExpanded] = useState(!activeConfig);
  const [snippet, setSnippet] = useState('');
  const [apiKey, setApiKey] = useState(activeConfig?.apiKey ?? '');
  const [projectId, setProjectId] = useState(activeConfig?.projectId ?? '');
  const [appId, setAppId] = useState(activeConfig?.appId ?? '');
  const [authDomain, setAuthDomain] = useState(activeConfig?.authDomain ?? '');

  const handleParseSnippet = () => {
    const parsed = parseConfigInput(snippet);
    if (!parsed) {
      showToast(
        'Could not detect apiKey, projectId, and appId in snippet.',
        'error'
      );
      return;
    }
    saveFirebaseWebConfig(parsed);
    showToast(
      `Firebase connected to "${parsed.projectId}"! Reloading services...`
    );
    window.setTimeout(() => window.location.reload(), 600);
  };

  const handleManualSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey.trim() || !projectId.trim() || !appId.trim()) {
      showToast('Please enter API Key, Project ID, and App ID.', 'error');
      return;
    }
    const cfg: FirebaseWebConfig = {
      apiKey: apiKey.trim(),
      projectId: projectId.trim(),
      appId: appId.trim(),
      authDomain: authDomain.trim() || `${projectId.trim()}.firebaseapp.com`,
      storageBucket: `${projectId.trim()}.appspot.com`,
    };
    saveFirebaseWebConfig(cfg);
    showToast(`Firebase connected to "${cfg.projectId}"!`);
    window.setTimeout(() => window.location.reload(), 600);
  };

  const handleDisconnect = () => {
    saveFirebaseWebConfig(null);
    showToast('Disconnected local Firebase Web Config.', 'info');
    window.setTimeout(() => window.location.reload(), 500);
  };

  return (
    <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
              activeConfig
                ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
            }`}
          >
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <span>Firebase Cloud Connection</span>
              {activeConfig ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300">
                  <CheckCircle2 className="w-3 h-3" />
                  Connected
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                  <CloudOff className="w-3 h-3" />
                  Local Mode
                </span>
              )}
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              {activeConfig
                ? `Active Project: ${activeConfig.projectId} • Syncs Auth & Firestore records`
                : 'Connect your Firebase project for live Google Sign-In, SMS OTP, and Cloud Firestore sync.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setExpanded((p) => !p)}
            className="px-3.5 py-2 rounded-xl bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300 text-xs font-bold"
          >
            {expanded ? 'Hide Config' : activeConfig ? 'Edit Config' : 'Connect Firebase'}
          </button>
          {activeConfig && (
            <button
              type="button"
              onClick={handleDisconnect}
              className="p-2 rounded-xl border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50"
              title="Disconnect Firebase config"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {expanded && (
        <div className="space-y-4 pt-2 border-t border-gray-100 dark:border-gray-800">
          <div className="rounded-xl bg-[#F8FAF7] dark:bg-gray-800/60 border border-gray-200/80 dark:border-gray-700 p-3.5 space-y-2">
            <label className="block text-xs font-bold text-gray-800 dark:text-gray-200">
              Option A: Paste `firebaseConfig` snippet from Firebase Console
            </label>
            <textarea
              rows={3}
              value={snippet}
              onChange={(e) => setSnippet(e.target.value)}
              placeholder={`const firebaseConfig = {\n  apiKey: "AIza...",\n  authDomain: "your-app.firebaseapp.com",\n  projectId: "your-app",\n  appId: "1:123:web:abc"\n};`}
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-xs font-mono text-gray-900 dark:text-white focus:outline-none focus:border-[#15803D]"
            />
            <button
              type="button"
              onClick={handleParseSnippet}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-bold"
            >
              <Cloud className="w-3.5 h-3.5" />
              <span>Parse & Connect Firebase</span>
            </button>
          </div>

          <form onSubmit={handleManualSave} className="space-y-3">
            <p className="text-xs font-bold text-gray-700 dark:text-gray-300">
              Option B: Enter Web App Credentials Manually
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                placeholder="Project ID (e.g., farmer-calc-in)"
                className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-xs text-gray-900 dark:text-white"
              />
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="Web API Key (AIza...)"
                className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-xs text-gray-900 dark:text-white"
              />
              <input
                type="text"
                value={authDomain}
                onChange={(e) => setAuthDomain(e.target.value)}
                placeholder="Auth Domain (project.firebaseapp.com)"
                className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-xs text-gray-900 dark:text-white"
              />
              <input
                type="text"
                value={appId}
                onChange={(e) => setAppId(e.target.value)}
                placeholder="App ID (1:...:web:...)"
                className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-xs text-gray-900 dark:text-white"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#DCFCE7] text-[#14532D] dark:bg-emerald-950 dark:text-emerald-300 text-xs font-bold"
            >
              Save Firebase Credentials
            </button>
          </form>
        </div>
      )}
    </section>
  );
};
