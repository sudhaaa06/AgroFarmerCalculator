import {
  FertilizerStockItem,
  FpoProductItem,
  INITIAL_FERTILIZER_STOCK,
  INITIAL_FPO_PRODUCTS,
  INITIAL_SEED_STOCK,
  SeedStockItem,
} from '../data/agriServicesData';

const KEYS = {
  fpoProducts: 'fc_agri_fpo_products_v1',
  savedNews: 'fc_agri_saved_news_v1',
  fertilizerStock: 'fc_agri_fertilizer_stock_v1',
  seedStock: 'fc_agri_seed_stock_v1',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors gracefully
  }
}

export function loadFpoProducts(): FpoProductItem[] {
  return readJson<FpoProductItem[]>(KEYS.fpoProducts, INITIAL_FPO_PRODUCTS);
}

export function saveFpoProducts(items: FpoProductItem[]): void {
  writeJson(KEYS.fpoProducts, items);
}

export function loadSavedNewsIds(): string[] {
  return readJson<string[]>(KEYS.savedNews, []);
}

export function saveSavedNewsIds(ids: string[]): void {
  writeJson(KEYS.savedNews, ids);
}

export function loadFertilizerStock(): FertilizerStockItem[] {
  return readJson<FertilizerStockItem[]>(KEYS.fertilizerStock, INITIAL_FERTILIZER_STOCK);
}

export function saveFertilizerStock(items: FertilizerStockItem[]): void {
  writeJson(KEYS.fertilizerStock, items);
}

export function loadSeedStock(): SeedStockItem[] {
  return readJson<SeedStockItem[]>(KEYS.seedStock, INITIAL_SEED_STOCK);
}

export function saveSeedStock(items: SeedStockItem[]): void {
  writeJson(KEYS.seedStock, items);
}
