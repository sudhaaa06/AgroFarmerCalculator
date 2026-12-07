import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';
import { getFirebaseServices } from '../lib/firebase';
import {
  CropCalendarTask,
  CropExpenseRecord,
  GeneralExpense,
  HarvestRecord,
  LandRecord,
  MachineryBooking,
  MachineryListing,
  SavedCalculation,
} from '../types/calculator';
import {
  clearOfflineSyncQueue,
  enqueueOfflineSync,
  loadOfflineSyncQueue,
  saveOfflineSyncQueue,
  SyncCollectionKey,
} from './offlineSyncQueue';

function stripUndefined(obj: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = v;
  }
  return out;
}

async function writeOrQueue(
  uid: string,
  col: SyncCollectionKey,
  recordId: string,
  payload: Record<string, unknown>
): Promise<boolean> {
  const services = getFirebaseServices();
  if (!services || (typeof navigator !== 'undefined' && !navigator.onLine)) {
    enqueueOfflineSync({ collection: col, action: 'upsert', recordId, payload });
    return false;
  }
  try {
    await setDoc(doc(services.db, 'users', uid, col, recordId), stripUndefined(payload));
    return true;
  } catch {
    enqueueOfflineSync({ collection: col, action: 'upsert', recordId, payload });
    return false;
  }
}

async function deleteOrQueue(
  uid: string,
  col: SyncCollectionKey,
  recordId: string
): Promise<boolean> {
  const services = getFirebaseServices();
  if (!services || (typeof navigator !== 'undefined' && !navigator.onLine)) {
    enqueueOfflineSync({ collection: col, action: 'delete', recordId });
    return false;
  }
  try {
    await deleteDoc(doc(services.db, 'users', uid, col, recordId));
    return true;
  } catch {
    enqueueOfflineSync({ collection: col, action: 'delete', recordId });
    return false;
  }
}

export async function syncSavedCalculationToCloud(
  uid: string,
  item: SavedCalculation
): Promise<void> {
  await writeOrQueue(uid, 'savedCalculations', item.id, {
    ...item,
    uid,
  });
}

export async function deleteSavedCalculationFromCloud(
  uid: string,
  calcId: string
): Promise<void> {
  await deleteOrQueue(uid, 'savedCalculations', calcId);
}

export async function syncGeneralExpenseToCloud(
  uid: string,
  expense: GeneralExpense
): Promise<void> {
  await writeOrQueue(uid, 'generalExpenses', expense.id, {
    ...expense,
    uid,
  });
}

export async function deleteGeneralExpenseFromCloud(
  uid: string,
  expenseId: string
): Promise<void> {
  await deleteOrQueue(uid, 'generalExpenses', expenseId);
}

export async function syncCropExpenseToCloud(
  uid: string,
  record: CropExpenseRecord
): Promise<void> {
  await writeOrQueue(uid, 'cropExpenses', record.id, {
    ...record,
    uid,
  });
}

export async function deleteCropExpenseFromCloud(
  uid: string,
  recordId: string
): Promise<void> {
  await deleteOrQueue(uid, 'cropExpenses', recordId);
}

export async function syncLandRecordToCloud(
  uid: string,
  record: LandRecord
): Promise<void> {
  await writeOrQueue(uid, 'landRecords', record.id, {
    ...record,
    uid,
  });
}

export async function deleteLandRecordFromCloud(
  uid: string,
  recordId: string
): Promise<void> {
  await deleteOrQueue(uid, 'landRecords', recordId);
}

export async function syncHarvestRecordToCloud(
  uid: string,
  record: HarvestRecord
): Promise<void> {
  await writeOrQueue(uid, 'harvestRecords', record.id, {
    ...record,
    uid,
  });
}

export async function deleteHarvestRecordFromCloud(
  uid: string,
  recordId: string
): Promise<void> {
  await deleteOrQueue(uid, 'harvestRecords', recordId);
}

export async function syncCropCalendarTaskToCloud(
  uid: string,
  task: CropCalendarTask
): Promise<void> {
  await writeOrQueue(uid, 'cropCalendar', task.id, {
    ...task,
    uid,
  });
}

export async function deleteCropCalendarTaskFromCloud(
  uid: string,
  taskId: string
): Promise<void> {
  await deleteOrQueue(uid, 'cropCalendar', taskId);
}

export async function flushOfflineSyncQueue(uid: string): Promise<{
  synced: number;
  remaining: number;
}> {
  const services = getFirebaseServices();
  const queue = loadOfflineSyncQueue();
  if (!services || queue.length === 0) {
    return { synced: 0, remaining: queue.length };
  }

  const remaining: typeof queue = [];
  let synced = 0;

  for (const item of queue) {
    try {
      const ref = doc(services.db, 'users', uid, item.collection, item.recordId);
      if (item.action === 'delete') {
        await deleteDoc(ref);
      } else if (item.payload && typeof item.payload === 'object') {
        await setDoc(ref, stripUndefined({ ...(item.payload as Record<string, unknown>), uid }));
      }
      synced++;
    } catch {
      remaining.push(item);
    }
  }

  if (remaining.length === 0) {
    clearOfflineSyncQueue();
  } else {
    saveOfflineSyncQueue(remaining);
  }
  return { synced, remaining: remaining.length };
}

export async function syncUserProfileToCloud(
  uid: string,
  profile: {
    name: string;
    email?: string;
    phone?: string;
    location?: string;
    provider: string;
    createdAt?: string;
  }
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;
  try {
    const userRef = doc(services.db, 'users', uid);
    const snap = await getDoc(userRef);
    const now = new Date().toISOString();

    const payload: Record<string, unknown> = {
      id: uid,
      uid,
      name: profile.name,
      provider: profile.provider,
      updatedAt: now,
      lastLoginAt: now,
    };
    if (profile.email) payload.email = profile.email;
    if (profile.phone) payload.phone = profile.phone;
    if (profile.location) payload.location = profile.location;

    if (!snap.exists()) {
      payload.createdAt = profile.createdAt ?? now;
      await setDoc(userRef, payload);
    } else {
      await setDoc(userRef, payload, { merge: true });
    }
  } catch {
    // ignore
  }
}

export async function submitFeedbackToCloud(payload: {
  id: string;
  category: string;
  message: string;
  contact?: string;
  stars?: number;
  uid?: string;
}): Promise<boolean> {
  const services = getFirebaseServices();
  if (!services) return false;
  try {
    const docPayload: Record<string, unknown> = {
      id: payload.id,
      category: payload.category,
      message: payload.message,
      createdAt: new Date().toISOString(),
    };
    if (payload.uid) docPayload.uid = payload.uid;
    if (payload.contact) docPayload.contact = payload.contact;
    if (typeof payload.stars === 'number' && payload.stars >= 1 && payload.stars <= 5) {
      docPayload.stars = Math.round(payload.stars);
    }
    await setDoc(doc(services.db, 'feedback', payload.id), docPayload);
    return true;
  } catch {
    return false;
  }
}

export async function fetchCloudUserRecords(uid: string): Promise<{
  savedCalculations: SavedCalculation[];
  generalExpenses: GeneralExpense[];
  cropExpenses: CropExpenseRecord[];
  landRecords: LandRecord[];
  harvestRecords: HarvestRecord[];
  cropCalendar: CropCalendarTask[];
} | null> {
  const services = getFirebaseServices();
  if (!services) return null;

  try {
    const [calcSnap, expSnap, cropSnap, landSnap, harvestSnap, calSnap] = await Promise.all([
      getDocs(
        query(
          collection(services.db, 'users', uid, 'savedCalculations'),
          orderBy('updatedAt', 'desc')
        )
      ),
      getDocs(
        query(
          collection(services.db, 'users', uid, 'generalExpenses'),
          orderBy('date', 'desc')
        )
      ),
      getDocs(
        query(
          collection(services.db, 'users', uid, 'cropExpenses'),
          orderBy('date', 'desc')
        )
      ),
      getDocs(
        query(
          collection(services.db, 'users', uid, 'landRecords'),
          orderBy('updatedAt', 'desc')
        )
      ),
      getDocs(
        query(
          collection(services.db, 'users', uid, 'harvestRecords'),
          orderBy('updatedAt', 'desc')
        )
      ),
      getDocs(
        query(
          collection(services.db, 'users', uid, 'cropCalendar'),
          orderBy('dueDate', 'asc')
        )
      ),
    ]);

    return {
      savedCalculations: calcSnap.docs.map((d) => d.data() as SavedCalculation),
      generalExpenses: expSnap.docs.map((d) => d.data() as GeneralExpense),
      cropExpenses: cropSnap.docs.map((d) => d.data() as CropExpenseRecord),
      landRecords: landSnap.docs.map((d) => d.data() as LandRecord),
      harvestRecords: harvestSnap.docs.map((d) => d.data() as HarvestRecord),
      cropCalendar: calSnap.docs.map((d) => d.data() as CropCalendarTask),
    };
  } catch {
    return null;
  }
}

export async function publishMachineryListingToCloud(
  listing: MachineryListing
): Promise<boolean> {
  const services = getFirebaseServices();
  if (!services) return false;
  try {
    const clean = stripUndefined({ ...listing });
    delete clean.isSample;
    await setDoc(doc(services.db, 'machineryListings', listing.id), clean);
    return true;
  } catch {
    return false;
  }
}

export async function fetchCloudMachineryListings(): Promise<MachineryListing[]> {
  const services = getFirebaseServices();
  if (!services) return [];
  try {
    const snap = await getDocs(
      query(collection(services.db, 'machineryListings'), orderBy('updatedAt', 'desc'))
    );
    return snap.docs.map((d) => d.data() as MachineryListing);
  } catch {
    return [];
  }
}

export async function submitMachineryBookingToCloud(
  booking: MachineryBooking
): Promise<boolean> {
  const services = getFirebaseServices();
  if (!services) return false;
  try {
    await setDoc(
      doc(services.db, 'machineryBookings', booking.id),
      stripUndefined({ ...booking })
    );
    return true;
  } catch {
    return false;
  }
}
