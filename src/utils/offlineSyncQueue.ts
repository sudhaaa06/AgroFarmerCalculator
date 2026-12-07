export type SyncCollectionKey =
  | 'savedCalculations'
  | 'generalExpenses'
  | 'cropExpenses'
  | 'landRecords'
  | 'harvestRecords'
  | 'cropCalendar';

export interface OfflineSyncMutation {
  id: string;
  collection: SyncCollectionKey;
  action: 'upsert' | 'delete';
  recordId: string;
  payload?: unknown;
  queuedAt: string;
}

const QUEUE_KEY = 'fc_offline_sync_queue_v1';

export function loadOfflineSyncQueue(): OfflineSyncMutation[] {
  try {
    const raw = window.localStorage.getItem(QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as OfflineSyncMutation[]) : [];
  } catch {
    return [];
  }
}

export function saveOfflineSyncQueue(queue: OfflineSyncMutation[]): void {
  try {
    window.localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  } catch {
    // ignore storage errors
  }
}

export function enqueueOfflineSync(
  mutation: Omit<OfflineSyncMutation, 'id' | 'queuedAt'>
): OfflineSyncMutation[] {
  const current = loadOfflineSyncQueue();
  // Coalesce repeated mutations on the same collection + recordId so only latest state syncs
  const filtered = current.filter(
    (m) => !(m.collection === mutation.collection && m.recordId === mutation.recordId)
  );
  const next: OfflineSyncMutation[] = [
    ...filtered,
    {
      ...mutation,
      id: `sync_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      queuedAt: new Date().toISOString(),
    },
  ];
  saveOfflineSyncQueue(next);
  return next;
}

export function clearOfflineSyncQueue(): void {
  saveOfflineSyncQueue([]);
}
