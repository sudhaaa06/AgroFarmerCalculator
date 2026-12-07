import {
  AppSettings,
  CalculatorId,
  CropCalendarTask,
  CropExpenseRecord,
  GeneralExpense,
  HarvestRecord,
  LandRecord,
  MachineryBooking,
  MachineryListing,
  SavedCalculation,
} from '../types/calculator';

const KEYS = {
  SAVED_CALCULATIONS: 'fc_saved_calculations_v1',
  GENERAL_EXPENSES: 'fc_general_expenses_v1',
  CROP_EXPENSES: 'fc_crop_expenses_v1',
  LAND_RECORDS: 'fc_land_records_v1',
  HARVEST_RECORDS: 'fc_harvest_records_v1',
  CROP_CALENDAR: 'fc_crop_calendar_v1',
  MACHINERY_LISTINGS: 'fc_machinery_listings_v1',
  MACHINERY_BOOKINGS: 'fc_machinery_bookings_v1',
  FAVORITES: 'fc_favorites_v1',
  RECENT: 'fc_recent_calculators_v1',
  SETTINGS: 'fc_settings_v1',
};

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  language: 'en',
  farmerName: '',
  location: '',
  defaultDieselPrice: 94,
  defaultLandUnit: 'acre',
  showCalculationSteps: true,
  googleMapsApiKey: '',
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSavedCalculations(): SavedCalculation[] {
  return safeRead<SavedCalculation[]>(KEYS.SAVED_CALCULATIONS, []);
}

export function saveSavedCalculations(items: SavedCalculation[]): void {
  safeWrite(KEYS.SAVED_CALCULATIONS, items);
}

export function loadGeneralExpenses(): GeneralExpense[] {
  return safeRead<GeneralExpense[]>(KEYS.GENERAL_EXPENSES, []);
}

export function saveGeneralExpenses(items: GeneralExpense[]): void {
  safeWrite(KEYS.GENERAL_EXPENSES, items);
}

export function loadCropExpenses(): CropExpenseRecord[] {
  return safeRead<CropExpenseRecord[]>(KEYS.CROP_EXPENSES, []);
}

export function saveCropExpenses(items: CropExpenseRecord[]): void {
  safeWrite(KEYS.CROP_EXPENSES, items);
}

export function loadLandRecords(): LandRecord[] {
  return safeRead<LandRecord[]>(KEYS.LAND_RECORDS, []);
}

export function saveLandRecords(items: LandRecord[]): void {
  safeWrite(KEYS.LAND_RECORDS, items);
}

export function loadHarvestRecords(): HarvestRecord[] {
  return safeRead<HarvestRecord[]>(KEYS.HARVEST_RECORDS, []);
}

export function saveHarvestRecords(items: HarvestRecord[]): void {
  safeWrite(KEYS.HARVEST_RECORDS, items);
}

export function loadCropCalendarTasks(): CropCalendarTask[] {
  return safeRead<CropCalendarTask[]>(KEYS.CROP_CALENDAR, []);
}

export function saveCropCalendarTasks(items: CropCalendarTask[]): void {
  safeWrite(KEYS.CROP_CALENDAR, items);
}

export function loadMachineryListings(): MachineryListing[] {
  return safeRead<MachineryListing[]>(KEYS.MACHINERY_LISTINGS, []);
}

export function saveMachineryListings(items: MachineryListing[]): void {
  safeWrite(KEYS.MACHINERY_LISTINGS, items);
}

export function loadMachineryBookings(): MachineryBooking[] {
  return safeRead<MachineryBooking[]>(KEYS.MACHINERY_BOOKINGS, []);
}

export function saveMachineryBookings(items: MachineryBooking[]): void {
  safeWrite(KEYS.MACHINERY_BOOKINGS, items);
}

export function loadFavorites(): CalculatorId[] {
  return safeRead<CalculatorId[]>(KEYS.FAVORITES, ['tractor', 'land-measurement', 'crop']);
}

export function saveFavorites(ids: CalculatorId[]): void {
  safeWrite(KEYS.FAVORITES, ids);
}

export function loadRecentCalculators(): CalculatorId[] {
  return safeRead<CalculatorId[]>(KEYS.RECENT, []);
}

export function saveRecentCalculators(ids: CalculatorId[]): void {
  safeWrite(KEYS.RECENT, ids);
}

export function loadSettings(): AppSettings {
  return {
    ...DEFAULT_SETTINGS,
    ...safeRead<Partial<AppSettings>>(KEYS.SETTINGS, {}),
  };
}

export function saveSettings(settings: AppSettings): void {
  safeWrite(KEYS.SETTINGS, settings);
}

export function clearAllAppData(): void {
  Object.values(KEYS).forEach((k) => {
    try {
      window.localStorage.removeItem(k);
    } catch {
      // ignore
    }
  });
}

export function createId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export async function shareCalculationText(
  title: string,
  lines: string[]
): Promise<'shared' | 'copied' | 'failed'> {
  const text = `${title}\n${'─'.repeat(28)}\n${lines.join('\n')}\n\nCalculated with Farmer Calculator`;
  if (typeof navigator !== 'undefined' && navigator.share) {
    try {
      await navigator.share({ title, text });
      return 'shared';
    } catch {
      // Fall through to clipboard
    }
  }
  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(text);
      return 'copied';
    } catch {
      return 'failed';
    }
  }
  return 'failed';
}

export function downloadTextReport(filename: string, title: string, lines: string[]): void {
  const content = [
    'FARMER CALCULATOR — CALCULATION REPORT',
    `Generated: ${new Date().toLocaleString('en-IN')}`,
    '========================================',
    title,
    '----------------------------------------',
    ...lines,
    '========================================',
  ].join('\n');

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
