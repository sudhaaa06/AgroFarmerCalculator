import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AppSettings,
  CalculatorId,
  CropExpenseRecord,
  GeneralExpense,
  LanguageCode,
  NavPage,
  SavedCalculation,
} from '../types/calculator';
import { TRANSLATIONS, TranslationDict } from '../i18n/translations';
import {
  clearAllAppData,
  createId,
  DEFAULT_SETTINGS,
  loadCropExpenses,
  loadFavorites,
  loadGeneralExpenses,
  loadRecentCalculators,
  loadSavedCalculations,
  loadSettings,
  saveCropExpenses,
  saveFavorites,
  saveGeneralExpenses,
  saveRecentCalculators,
  saveSavedCalculations,
  saveSettings,
} from '../utils/storage';
import {
  deleteCropExpenseFromCloud,
  deleteGeneralExpenseFromCloud,
  deleteSavedCalculationFromCloud,
  fetchCloudUserRecords,
  syncCropExpenseToCloud,
  syncGeneralExpenseToCloud,
  syncSavedCalculationToCloud,
} from '../utils/firebaseSync';

interface ToastState {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}

interface AppContextValue {
  activePage: NavPage;
  activeCalculator: CalculatorId | null;
  pendingRestore: SavedCalculation | null;
  clearPendingRestore: () => void;
  navigateTo: (page: NavPage) => void;
  openCalculator: (id: CalculatorId, restoreRecord?: SavedCalculation) => void;
  closeCalculator: () => void;

  savedCalculations: SavedCalculation[];
  saveCalculation: (
    payload: Omit<SavedCalculation, 'id' | 'createdAt' | 'updatedAt'>,
    existingId?: string
  ) => SavedCalculation;
  deleteSavedCalculation: (id: string) => void;
  renameSavedCalculation: (id: string, title: string, notes?: string) => void;

  generalExpenses: GeneralExpense[];
  addGeneralExpense: (expense: Omit<GeneralExpense, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateGeneralExpense: (id: string, updates: Partial<Omit<GeneralExpense, 'id' | 'createdAt'>>) => void;
  deleteGeneralExpense: (id: string) => void;

  cropExpenses: CropExpenseRecord[];
  addCropExpenseRecord: (record: Omit<CropExpenseRecord, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateCropExpenseRecord: (id: string, record: Omit<CropExpenseRecord, 'id' | 'createdAt' | 'updatedAt'>) => void;
  deleteCropExpenseRecord: (id: string) => void;

  favorites: CalculatorId[];
  toggleFavorite: (id: CalculatorId) => void;
  recentCalculators: CalculatorId[];

  settings: AppSettings;
  dict: TranslationDict;
  updateSettings: (partial: Partial<AppSettings>) => void;
  setLanguage: (lang: LanguageCode) => void;
  resetAllData: () => void;

  toast: ToastState | null;
  showToast: (message: string, type?: ToastState['type']) => void;
  cloudUid: string | null;
  setCloudUid: (uid: string | null) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activePage, setActivePage] = useState<NavPage>('home');
  const [activeCalculator, setActiveCalculator] = useState<CalculatorId | null>(null);
  const [pendingRestore, setPendingRestore] = useState<SavedCalculation | null>(null);

  const [savedCalculations, setSavedCalculations] = useState<SavedCalculation[]>(() =>
    loadSavedCalculations()
  );
  const [generalExpenses, setGeneralExpenses] = useState<GeneralExpense[]>(() =>
    loadGeneralExpenses()
  );
  const [cropExpenses, setCropExpenses] = useState<CropExpenseRecord[]>(() =>
    loadCropExpenses()
  );
  const [favorites, setFavorites] = useState<CalculatorId[]>(() => loadFavorites());
  const [recentCalculators, setRecentCalculators] = useState<CalculatorId[]>(() =>
    loadRecentCalculators()
  );
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [toast, setToast] = useState<ToastState | null>(null);
  const [cloudUid, setCloudUid] = useState<string | null>(null);

  // Pull and merge Firestore records whenever a Firebase user signs in
  useEffect(() => {
    if (!cloudUid) return;
    let cancelled = false;
    fetchCloudUserRecords(cloudUid).then((cloud) => {
      if (cancelled || !cloud) return;

      if (cloud.savedCalculations.length > 0) {
        setSavedCalculations((prev) => {
          const map = new Map<string, SavedCalculation>();
          prev.forEach((item) => map.set(item.id, item));
          cloud.savedCalculations.forEach((item) => map.set(item.id, item));
          const merged = Array.from(map.values()).sort((a, b) =>
            b.updatedAt.localeCompare(a.updatedAt)
          );
          saveSavedCalculations(merged);
          return merged;
        });
      }

      if (cloud.generalExpenses.length > 0) {
        setGeneralExpenses((prev) => {
          const map = new Map<string, GeneralExpense>();
          prev.forEach((item) => map.set(item.id, item));
          cloud.generalExpenses.forEach((item) => map.set(item.id, item));
          const merged = Array.from(map.values()).sort((a, b) =>
            b.date.localeCompare(a.date)
          );
          saveGeneralExpenses(merged);
          return merged;
        });
      }

      if (cloud.cropExpenses.length > 0) {
        setCropExpenses((prev) => {
          const map = new Map<string, CropExpenseRecord>();
          prev.forEach((item) => map.set(item.id, item));
          cloud.cropExpenses.forEach((item) => map.set(item.id, item));
          const merged = Array.from(map.values()).sort((a, b) =>
            b.date.localeCompare(a.date)
          );
          saveCropExpenses(merged);
          return merged;
        });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [cloudUid]);

  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  const showToast = useCallback(
    (message: string, type: ToastState['type'] = 'success') => {
      const id = createId('toast');
      setToast({ id, message, type });
      window.setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, 3200);
    },
    []
  );

  const navigateTo = useCallback((page: NavPage) => {
    setActivePage(page);
    setActiveCalculator(null);
    setPendingRestore(null);
    window.scrollTo(0, 0);
  }, []);

  const openCalculator = useCallback(
    (id: CalculatorId, restoreRecord?: SavedCalculation) => {
      setActiveCalculator(id);
      setPendingRestore(restoreRecord ?? null);
      window.scrollTo(0, 0);
      setRecentCalculators((prev) => {
        const next = [id, ...prev.filter((item) => item !== id)].slice(0, 6);
        saveRecentCalculators(next);
        return next;
      });
    },
    []
  );

  const closeCalculator = useCallback(() => {
    setActiveCalculator(null);
    setPendingRestore(null);
  }, []);

  const clearPendingRestore = useCallback(() => {
    setPendingRestore(null);
  }, []);

  const saveCalculation = useCallback(
    (
      payload: Omit<SavedCalculation, 'id' | 'createdAt' | 'updatedAt'>,
      existingId?: string
    ): SavedCalculation => {
      const now = new Date().toISOString();
      let savedItem: SavedCalculation | null = null;

      setSavedCalculations((prev) => {
        let next: SavedCalculation[];
        if (existingId && prev.some((item) => item.id === existingId)) {
          next = prev.map((item) => {
            if (item.id === existingId) {
              savedItem = { ...item, ...payload, updatedAt: now };
              return savedItem;
            }
            return item;
          });
        } else {
          savedItem = {
            ...payload,
            id: createId('calc'),
            createdAt: now,
            updatedAt: now,
          };
          next = [savedItem, ...prev];
        }
        saveSavedCalculations(next);
        return next;
      });

      const finalRecord = savedItem ?? {
        ...payload,
        id: existingId ?? createId('calc'),
        createdAt: now,
        updatedAt: now,
      };
      if (cloudUid) {
        syncSavedCalculationToCloud(cloudUid, finalRecord);
      }

      showToast(existingId ? 'Saved calculation updated' : 'Calculation saved locally');
      return finalRecord;
    },
    [cloudUid, showToast]
  );

  const deleteSavedCalculation = useCallback(
    (id: string) => {
      setSavedCalculations((prev) => {
        const next = prev.filter((item) => item.id !== id);
        saveSavedCalculations(next);
        return next;
      });
      if (cloudUid) {
        deleteSavedCalculationFromCloud(cloudUid, id);
      }
      showToast('Saved record deleted', 'info');
    },
    [cloudUid, showToast]
  );

  const renameSavedCalculation = useCallback(
    (id: string, title: string, notes?: string) => {
      let updated: SavedCalculation | null = null;
      setSavedCalculations((prev) => {
        const next = prev.map((item) => {
          if (item.id === id) {
            updated = {
              ...item,
              title,
              notes,
              updatedAt: new Date().toISOString(),
            };
            return updated;
          }
          return item;
        });
        saveSavedCalculations(next);
        return next;
      });
      if (cloudUid && updated) {
        syncSavedCalculationToCloud(cloudUid, updated);
      }
      showToast('Record updated');
    },
    [cloudUid, showToast]
  );

  const addGeneralExpense = useCallback(
    (expense: Omit<GeneralExpense, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const entry: GeneralExpense = {
        ...expense,
        id: createId('exp'),
        createdAt: now,
        updatedAt: now,
      };
      setGeneralExpenses((prev) => {
        const next = [entry, ...prev];
        saveGeneralExpenses(next);
        return next;
      });
      if (cloudUid) {
        syncGeneralExpenseToCloud(cloudUid, entry);
      }
      showToast('Expense added');
    },
    [cloudUid, showToast]
  );

  const updateGeneralExpense = useCallback(
    (id: string, updates: Partial<Omit<GeneralExpense, 'id' | 'createdAt'>>) => {
      let updated: GeneralExpense | null = null;
      setGeneralExpenses((prev) => {
        const next = prev.map((item) => {
          if (item.id === id) {
            updated = {
              ...item,
              ...updates,
              updatedAt: new Date().toISOString(),
            };
            return updated;
          }
          return item;
        });
        saveGeneralExpenses(next);
        return next;
      });
      if (cloudUid && updated) {
        syncGeneralExpenseToCloud(cloudUid, updated);
      }
      showToast('Expense updated');
    },
    [cloudUid, showToast]
  );

  const deleteGeneralExpense = useCallback(
    (id: string) => {
      setGeneralExpenses((prev) => {
        const next = prev.filter((item) => item.id !== id);
        saveGeneralExpenses(next);
        return next;
      });
      if (cloudUid) {
        deleteGeneralExpenseFromCloud(cloudUid, id);
      }
      showToast('Expense removed', 'info');
    },
    [cloudUid, showToast]
  );

  const addCropExpenseRecord = useCallback(
    (record: Omit<CropExpenseRecord, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const entry: CropExpenseRecord = {
        ...record,
        id: createId('cropexp'),
        createdAt: now,
        updatedAt: now,
      };
      setCropExpenses((prev) => {
        const next = [entry, ...prev];
        saveCropExpenses(next);
        return next;
      });
      if (cloudUid) {
        syncCropExpenseToCloud(cloudUid, entry);
      }
      showToast(`${record.cropName} expense record saved`);
    },
    [cloudUid, showToast]
  );

  const updateCropExpenseRecord = useCallback(
    (
      id: string,
      record: Omit<CropExpenseRecord, 'id' | 'createdAt' | 'updatedAt'>
    ) => {
      let updated: CropExpenseRecord | null = null;
      setCropExpenses((prev) => {
        const next = prev.map((item) => {
          if (item.id === id) {
            updated = {
              ...item,
              ...record,
              updatedAt: new Date().toISOString(),
            };
            return updated;
          }
          return item;
        });
        saveCropExpenses(next);
        return next;
      });
      if (cloudUid && updated) {
        syncCropExpenseToCloud(cloudUid, updated);
      }
      showToast('Crop expense record updated');
    },
    [cloudUid, showToast]
  );

  const deleteCropExpenseRecord = useCallback(
    (id: string) => {
      setCropExpenses((prev) => {
        const next = prev.filter((item) => item.id !== id);
        saveCropExpenses(next);
        return next;
      });
      if (cloudUid) {
        deleteCropExpenseFromCloud(cloudUid, id);
      }
      showToast('Crop expense record deleted', 'info');
    },
    [cloudUid, showToast]
  );

  const toggleFavorite = useCallback((id: CalculatorId) => {
    setFavorites((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      saveFavorites(next);
      return next;
    });
  }, []);

  const updateSettings = useCallback((partial: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...partial };
      saveSettings(next);
      return next;
    });
  }, []);

  const setLanguage = useCallback(
    (language: LanguageCode) => {
      updateSettings({ language });
    },
    [updateSettings]
  );

  const dict = TRANSLATIONS[settings.language] ?? TRANSLATIONS.en;

  const resetAllData = useCallback(() => {
    clearAllAppData();
    setSavedCalculations([]);
    setGeneralExpenses([]);
    setCropExpenses([]);
    setFavorites(['tractor', 'land-measurement', 'crop']);
    setRecentCalculators([]);
    setSettings(DEFAULT_SETTINGS);
    showToast('All local app data has been cleared', 'info');
  }, [showToast]);

  return (
    <AppContext.Provider
      value={{
        activePage,
        activeCalculator,
        pendingRestore,
        clearPendingRestore,
        navigateTo,
        openCalculator,
        closeCalculator,
        savedCalculations,
        saveCalculation,
        deleteSavedCalculation,
        renameSavedCalculation,
        generalExpenses,
        addGeneralExpense,
        updateGeneralExpense,
        deleteGeneralExpense,
        cropExpenses,
        addCropExpenseRecord,
        updateCropExpenseRecord,
        deleteCropExpenseRecord,
        favorites,
        toggleFavorite,
        recentCalculators,
        settings,
        dict,
        updateSettings,
        setLanguage,
        resetAllData,
        toast,
        showToast,
        cloudUid,
        setCloudUid,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
