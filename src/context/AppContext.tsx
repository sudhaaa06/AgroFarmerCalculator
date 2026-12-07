import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AgriServiceId,
  AppSettings,
  CalculatorId,
  CropCalendarTask,
  CropExpenseRecord,
  GeneralExpense,
  HarvestRecord,
  LandRecord,
  LanguageCode,
  NavPage,
  SavedCalculation,
} from '../types/calculator';
import { TRANSLATIONS, TranslationDict } from '../i18n/translations';
import {
  clearAllAppData,
  createId,
  DEFAULT_SETTINGS,
  loadCropCalendarTasks,
  loadCropExpenses,
  loadFavorites,
  loadGeneralExpenses,
  loadHarvestRecords,
  loadLandRecords,
  loadRecentCalculators,
  loadSavedCalculations,
  loadSettings,
  saveCropCalendarTasks,
  saveCropExpenses,
  saveFavorites,
  saveGeneralExpenses,
  saveHarvestRecords,
  saveLandRecords,
  saveRecentCalculators,
  saveSavedCalculations,
  saveSettings,
} from '../utils/storage';
import {
  deleteCropCalendarTaskFromCloud,
  deleteCropExpenseFromCloud,
  deleteGeneralExpenseFromCloud,
  deleteHarvestRecordFromCloud,
  deleteLandRecordFromCloud,
  deleteSavedCalculationFromCloud,
  fetchCloudUserRecords,
  flushOfflineSyncQueue,
  syncCropCalendarTaskToCloud,
  syncCropExpenseToCloud,
  syncGeneralExpenseToCloud,
  syncHarvestRecordToCloud,
  syncLandRecordToCloud,
  syncSavedCalculationToCloud,
} from '../utils/firebaseSync';
import { loadOfflineSyncQueue } from '../utils/offlineSyncQueue';

function mergeById<T extends { id: string }>(
  localItems: T[],
  cloudItems: T[],
  sortFn: (a: T, b: T) => number
): T[] {
  const map = new Map<string, T>();
  localItems.forEach((item) => map.set(item.id, item));
  cloudItems.forEach((item) => map.set(item.id, item));
  return Array.from(map.values()).sort(sortFn);
}

interface ToastState {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}

interface AppContextValue {
  activePage: NavPage;
  activeCalculator: CalculatorId | null;
  activeAgriService: AgriServiceId | null;
  pendingRestore: SavedCalculation | null;
  clearPendingRestore: () => void;
  navigateTo: (page: NavPage) => void;
  openCalculator: (id: CalculatorId, restoreRecord?: SavedCalculation) => void;
  closeCalculator: () => void;
  openAgriService: (id: AgriServiceId) => void;
  closeAgriService: () => void;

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

  landRecords: LandRecord[];
  addLandRecord: (record: Omit<LandRecord, 'id' | 'createdAt' | 'updatedAt'>) => void;
  deleteLandRecord: (id: string) => void;

  harvestRecords: HarvestRecord[];
  addHarvestRecord: (record: Omit<HarvestRecord, 'id' | 'createdAt' | 'updatedAt'>) => void;
  toggleHarvestStatus: (id: string) => void;
  deleteHarvestRecord: (id: string) => void;

  cropCalendarTasks: CropCalendarTask[];
  addCropCalendarTask: (task: Omit<CropCalendarTask, 'id' | 'createdAt' | 'updatedAt'>) => void;
  addCropCalendarBatch: (tasks: Array<Omit<CropCalendarTask, 'id' | 'createdAt' | 'updatedAt'>>) => void;
  toggleCropCalendarTask: (id: string) => void;
  deleteCropCalendarTask: (id: string) => void;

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
  isOnline: boolean;
  pendingSyncCount: number;
  syncOfflineQueueNow: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activePage, setActivePage] = useState<NavPage>('home');
  const [activeCalculator, setActiveCalculator] = useState<CalculatorId | null>(null);
  const [activeAgriService, setActiveAgriService] = useState<AgriServiceId | null>(null);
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
  const [landRecords, setLandRecords] = useState<LandRecord[]>(() =>
    loadLandRecords()
  );
  const [harvestRecords, setHarvestRecords] = useState<HarvestRecord[]>(() =>
    loadHarvestRecords()
  );
  const [cropCalendarTasks, setCropCalendarTasks] = useState<CropCalendarTask[]>(() =>
    loadCropCalendarTasks()
  );
  const [favorites, setFavorites] = useState<CalculatorId[]>(() => loadFavorites());
  const [recentCalculators, setRecentCalculators] = useState<CalculatorId[]>(() =>
    loadRecentCalculators()
  );
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [toast, setToast] = useState<ToastState | null>(null);
  const [cloudUid, setCloudUid] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(
    () => loadOfflineSyncQueue().length
  );

  const syncOfflineQueueNow = useCallback(async () => {
    if (!cloudUid || (typeof navigator !== 'undefined' && !navigator.onLine)) {
      setPendingSyncCount(loadOfflineSyncQueue().length);
      return;
    }
    const res = await flushOfflineSyncQueue(cloudUid);
    setPendingSyncCount(res.remaining);
    if (res.synced > 0) {
      setToast({
        id: createId('toast'),
        message: `Synced ${res.synced} offline record(s) to cloud`,
        type: 'success',
      });
    }
  }, [cloudUid]);

  useEffect(() => {
    const onOnline = () => {
      setIsOnline(true);
      void syncOfflineQueueNow();
    };
    const onOffline = () => {
      setIsOnline(false);
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [syncOfflineQueueNow]);

  // Pull and merge Firestore records whenever a Firebase user signs in
  useEffect(() => {
    if (!cloudUid) return;
    let cancelled = false;
    void flushOfflineSyncQueue(cloudUid).then((res) => {
      if (!cancelled) setPendingSyncCount(res.remaining);
    });

    fetchCloudUserRecords(cloudUid).then((cloud) => {
      if (cancelled || !cloud) return;

      if (cloud.savedCalculations.length > 0) {
        setSavedCalculations((prev) => {
          const merged = mergeById(prev, cloud.savedCalculations, (a, b) =>
            b.updatedAt.localeCompare(a.updatedAt)
          );
          saveSavedCalculations(merged);
          return merged;
        });
      }

      if (cloud.generalExpenses.length > 0) {
        setGeneralExpenses((prev) => {
          const merged = mergeById(prev, cloud.generalExpenses, (a, b) =>
            b.date.localeCompare(a.date)
          );
          saveGeneralExpenses(merged);
          return merged;
        });
      }

      if (cloud.cropExpenses.length > 0) {
        setCropExpenses((prev) => {
          const merged = mergeById(prev, cloud.cropExpenses, (a, b) =>
            b.date.localeCompare(a.date)
          );
          saveCropExpenses(merged);
          return merged;
        });
      }

      if (cloud.landRecords.length > 0) {
        setLandRecords((prev) => {
          const merged = mergeById(prev, cloud.landRecords, (a, b) =>
            b.updatedAt.localeCompare(a.updatedAt)
          );
          saveLandRecords(merged);
          return merged;
        });
      }

      if (cloud.harvestRecords.length > 0) {
        setHarvestRecords((prev) => {
          const merged = mergeById(prev, cloud.harvestRecords, (a, b) =>
            b.updatedAt.localeCompare(a.updatedAt)
          );
          saveHarvestRecords(merged);
          return merged;
        });
      }

      if (cloud.cropCalendar.length > 0) {
        setCropCalendarTasks((prev) => {
          const merged = mergeById(prev, cloud.cropCalendar, (a, b) =>
            a.dueDate.localeCompare(b.dueDate)
          );
          saveCropCalendarTasks(merged);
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
    setActiveAgriService(null);
    setPendingRestore(null);
    window.scrollTo(0, 0);
  }, []);

  const openCalculator = useCallback(
    (id: CalculatorId, restoreRecord?: SavedCalculation) => {
      setActiveCalculator(id);
      setActiveAgriService(null);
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

  const openAgriService = useCallback((id: AgriServiceId) => {
    setActiveCalculator(null);
    setPendingRestore(null);
    setActivePage('agri-hub');
    setActiveAgriService(id);
    window.scrollTo(0, 0);
  }, []);

  const closeAgriService = useCallback(() => {
    setActiveAgriService(null);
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

  const addLandRecord = useCallback(
    (record: Omit<LandRecord, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const entry: LandRecord = {
        ...record,
        id: createId('land'),
        createdAt: now,
        updatedAt: now,
      };
      setLandRecords((prev) => {
        const next = [entry, ...prev];
        saveLandRecords(next);
        return next;
      });
      if (cloudUid) {
        void syncLandRecordToCloud(cloudUid, entry).then(() =>
          setPendingSyncCount(loadOfflineSyncQueue().length)
        );
      }
      showToast('Land record saved');
    },
    [cloudUid, showToast]
  );

  const deleteLandRecord = useCallback(
    (id: string) => {
      setLandRecords((prev) => {
        const next = prev.filter((r) => r.id !== id);
        saveLandRecords(next);
        return next;
      });
      if (cloudUid) {
        void deleteLandRecordFromCloud(cloudUid, id).then(() =>
          setPendingSyncCount(loadOfflineSyncQueue().length)
        );
      }
      showToast('Land record deleted', 'info');
    },
    [cloudUid, showToast]
  );

  const addHarvestRecord = useCallback(
    (record: Omit<HarvestRecord, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const entry: HarvestRecord = {
        ...record,
        id: createId('harv'),
        createdAt: now,
        updatedAt: now,
      };
      setHarvestRecords((prev) => {
        const next = [entry, ...prev];
        saveHarvestRecords(next);
        return next;
      });
      if (cloudUid) {
        void syncHarvestRecordToCloud(cloudUid, entry).then(() =>
          setPendingSyncCount(loadOfflineSyncQueue().length)
        );
      }
      showToast('Crop & harvest record saved');
    },
    [cloudUid, showToast]
  );

  const toggleHarvestStatus = useCallback(
    (id: string) => {
      let updated: HarvestRecord | null = null;
      setHarvestRecords((prev) => {
        const next = prev.map((r) => {
          if (r.id === id) {
            updated = {
              ...r,
              status: r.status === 'growing' ? 'harvested' : 'growing',
              harvestDate:
                r.status === 'growing'
                  ? r.harvestDate || new Date().toISOString().slice(0, 10)
                  : r.harvestDate,
              updatedAt: new Date().toISOString(),
            };
            return updated;
          }
          return r;
        });
        saveHarvestRecords(next);
        return next;
      });
      if (cloudUid && updated) {
        void syncHarvestRecordToCloud(cloudUid, updated).then(() =>
          setPendingSyncCount(loadOfflineSyncQueue().length)
        );
      }
      showToast('Harvest status updated');
    },
    [cloudUid, showToast]
  );

  const deleteHarvestRecord = useCallback(
    (id: string) => {
      setHarvestRecords((prev) => {
        const next = prev.filter((r) => r.id !== id);
        saveHarvestRecords(next);
        return next;
      });
      if (cloudUid) {
        void deleteHarvestRecordFromCloud(cloudUid, id).then(() =>
          setPendingSyncCount(loadOfflineSyncQueue().length)
        );
      }
      showToast('Harvest record deleted', 'info');
    },
    [cloudUid, showToast]
  );

  const addCropCalendarTask = useCallback(
    (task: Omit<CropCalendarTask, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const entry: CropCalendarTask = {
        ...task,
        id: createId('task'),
        createdAt: now,
        updatedAt: now,
      };
      setCropCalendarTasks((prev) => {
        const next = [...prev, entry].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
        saveCropCalendarTasks(next);
        return next;
      });
      if (cloudUid) {
        void syncCropCalendarTaskToCloud(cloudUid, entry).then(() =>
          setPendingSyncCount(loadOfflineSyncQueue().length)
        );
      }
      showToast('Crop calendar reminder added');
    },
    [cloudUid, showToast]
  );

  const addCropCalendarBatch = useCallback(
    (tasks: Array<Omit<CropCalendarTask, 'id' | 'createdAt' | 'updatedAt'>>) => {
      const now = new Date().toISOString();
      const entries: CropCalendarTask[] = tasks.map((t) => ({
        ...t,
        id: createId('task'),
        createdAt: now,
        updatedAt: now,
      }));
      setCropCalendarTasks((prev) => {
        const next = [...prev, ...entries].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
        saveCropCalendarTasks(next);
        return next;
      });
      if (cloudUid) {
        entries.forEach((entry) => {
          void syncCropCalendarTaskToCloud(cloudUid, entry);
        });
      }
      showToast(`Scheduled ${entries.length} crop calendar milestones`);
    },
    [cloudUid, showToast]
  );

  const toggleCropCalendarTask = useCallback(
    (id: string) => {
      let updated: CropCalendarTask | null = null;
      setCropCalendarTasks((prev) => {
        const next = prev.map((t) => {
          if (t.id === id) {
            updated = {
              ...t,
              completed: !t.completed,
              updatedAt: new Date().toISOString(),
            };
            return updated;
          }
          return t;
        });
        saveCropCalendarTasks(next);
        return next;
      });
      if (cloudUid && updated) {
        void syncCropCalendarTaskToCloud(cloudUid, updated).then(() =>
          setPendingSyncCount(loadOfflineSyncQueue().length)
        );
      }
    },
    [cloudUid]
  );

  const deleteCropCalendarTask = useCallback(
    (id: string) => {
      setCropCalendarTasks((prev) => {
        const next = prev.filter((t) => t.id !== id);
        saveCropCalendarTasks(next);
        return next;
      });
      if (cloudUid) {
        void deleteCropCalendarTaskFromCloud(cloudUid, id).then(() =>
          setPendingSyncCount(loadOfflineSyncQueue().length)
        );
      }
      showToast('Reminder deleted', 'info');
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
        activeAgriService,
        pendingRestore,
        clearPendingRestore,
        navigateTo,
        openCalculator,
        closeCalculator,
        openAgriService,
        closeAgriService,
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
        landRecords,
        addLandRecord,
        deleteLandRecord,
        harvestRecords,
        addHarvestRecord,
        toggleHarvestStatus,
        deleteHarvestRecord,
        cropCalendarTasks,
        addCropCalendarTask,
        addCropCalendarBatch,
        toggleCropCalendarTask,
        deleteCropCalendarTask,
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
        isOnline,
        pendingSyncCount,
        syncOfflineQueueNow,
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
