export type CalculatorId =
  | 'tractor'
  | 'land-measurement'
  | 'jcb'
  | 'tractor-area'
  | 'general-expenses'
  | 'crop'
  | 'crop-expenses'
  | 'interest'
  | 'emi'
  | 'sip';

export type AgriServiceId =
  | 'fpo-products'
  | 'agri-news'
  | 'organic-products'
  | 'fertilizer-stock'
  | 'seed-stock'
  | 'market-price'
  | 'weather-advisory'
  | 'crop-disease'
  | 'farm-management'
  | 'water-fertilizer'
  | 'crop-calendar'
  | 'gov-schemes'
  | 'machinery-market'
  | 'pdf-reports';

export type NavPage =
  | 'home'
  | 'calculators'
  | 'agri-hub'
  | 'saved'
  | 'expenses'
  | 'settings'
  | 'about';

export type CalculatorCategory = 'machinery' | 'land' | 'crop' | 'finance';

export interface CalculatorMeta {
  id: CalculatorId;
  name: string;
  shortName: string;
  description: string;
  category: CalculatorCategory;
  categoryLabel: string;
  iconName: string;
  keywords: string[];
  badge?: string;
}

export interface SavedCalculation {
  id: string;
  calculatorId: CalculatorId;
  calculatorName: string;
  title: string;
  primaryLabel: string;
  primaryValue: string;
  inputsSummary: Array<{ label: string; value: string }>;
  resultsSummary: Array<{ label: string; value: string }>;
  rawData?: Record<string, unknown>;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type GeneralExpenseCategory =
  | 'Labour'
  | 'Transport'
  | 'Equipment'
  | 'Electricity'
  | 'Water'
  | 'Maintenance'
  | 'Other';

export interface GeneralExpense {
  id: string;
  category: GeneralExpenseCategory;
  amount: number;
  date: string; // YYYY-MM-DD
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface CropExpenseBreakdown {
  landPreparation: number;
  seeds: number;
  fertilizers: number;
  pesticides: number;
  irrigation: number;
  labour: number;
  harvesting: number;
  transportation: number;
  other: number;
}

export interface CropExpenseRecord {
  id: string;
  cropName: string;
  landAreaAcres: number;
  season: string;
  expenses: CropExpenseBreakdown;
  totalExpense: number;
  costPerAcre: number;
  expectedIncome: number;
  netProfitOrLoss: number;
  date: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type LandUnit =
  | 'acre'
  | 'cent'
  | 'hectare'
  | 'sqft'
  | 'sqm'
  | 'sqyd'
  | 'ground'
  | 'kuzhi'
  | 'maa';

export type LanguageCode =
  | 'en'
  | 'ta'
  | 'hi'
  | 'te'
  | 'kn'
  | 'ml'
  | 'mr'
  | 'gu'
  | 'pa'
  | 'bn';

export interface LatLngPoint {
  lat: number;
  lng: number;
}

export interface AppSettings {
  theme: 'light' | 'dark';
  language: LanguageCode;
  farmerName: string;
  location: string;
  defaultDieselPrice: number;
  defaultLandUnit: LandUnit;
  showCalculationSteps: boolean;
  googleMapsApiKey: string;
}

export interface LandRecord {
  id: string;
  plotName: string;
  surveyNumber?: string;
  village?: string;
  district?: string;
  areaAcres: number;
  soilType?: string;
  irrigationType?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface HarvestRecord {
  id: string;
  landRecordId?: string;
  plotName?: string;
  cropName: string;
  season?: string;
  areaAcres: number;
  sowingDate?: string;
  harvestDate?: string;
  yieldQuintals: number;
  pricePerQuintal: number;
  grossIncome: number;
  totalExpense: number;
  netProfitOrLoss: number;
  status: 'growing' | 'harvested';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type CropTaskType =
  | 'sowing'
  | 'fertilizer'
  | 'irrigation'
  | 'pest'
  | 'harvest'
  | 'other';

export interface CropCalendarTask {
  id: string;
  cropName: string;
  taskTitle: string;
  taskType: CropTaskType;
  dueDate: string; // YYYY-MM-DD
  completed: boolean;
  reminderEnabled?: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type MachineType =
  | 'tractor'
  | 'jcb'
  | 'harvester'
  | 'rotavator'
  | 'drone'
  | 'tiller';

export interface MachineryListing {
  id: string;
  ownerUid: string;
  ownerName: string;
  phone: string;
  district: string;
  taluk: string;
  machineType: MachineType;
  title: string;
  ratePerHour: number;
  ratePerAcre: number;
  available: boolean;
  specs: string;
  isSample?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MachineryBooking {
  id: string;
  listingId: string;
  machineTitle: string;
  ownerUid: string;
  requesterUid: string;
  requesterName: string;
  requesterPhone: string;
  workDate: string;
  estimatedUnits: number;
  status: 'requested' | 'accepted' | 'declined' | 'completed' | 'cancelled';
  notes?: string;
  createdAt: string;
  updatedAt: string;
}
