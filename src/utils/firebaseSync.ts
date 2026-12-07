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
  CropExpenseRecord,
  GeneralExpense,
  SavedCalculation,
} from '../types/calculator';

export async function syncSavedCalculationToCloud(
  uid: string,
  item: SavedCalculation
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;
  try {
    const ref = doc(services.db, 'users', uid, 'savedCalculations', item.id);
    const payload: Record<string, unknown> = {
      id: item.id,
      uid,
      calculatorId: item.calculatorId,
      calculatorName: item.calculatorName,
      title: item.title,
      primaryLabel: item.primaryLabel,
      primaryValue: item.primaryValue,
      inputsSummary: item.inputsSummary,
      resultsSummary: item.resultsSummary,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
    if (item.rawData && typeof item.rawData === 'object') {
      payload.rawData = item.rawData;
    }
    if (item.notes !== undefined) {
      payload.notes = item.notes;
    }
    await setDoc(ref, payload);
  } catch {
    // Keep local-first operation uninterrupted if offline or rules reject
  }
}

export async function deleteSavedCalculationFromCloud(
  uid: string,
  calcId: string
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;
  try {
    await deleteDoc(doc(services.db, 'users', uid, 'savedCalculations', calcId));
  } catch {
    // ignore
  }
}

export async function syncGeneralExpenseToCloud(
  uid: string,
  expense: GeneralExpense
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;
  try {
    await setDoc(doc(services.db, 'users', uid, 'generalExpenses', expense.id), {
      ...expense,
      uid,
    });
  } catch {
    // ignore
  }
}

export async function deleteGeneralExpenseFromCloud(
  uid: string,
  expenseId: string
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;
  try {
    await deleteDoc(doc(services.db, 'users', uid, 'generalExpenses', expenseId));
  } catch {
    // ignore
  }
}

export async function syncCropExpenseToCloud(
  uid: string,
  record: CropExpenseRecord
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;
  try {
    const payload: Record<string, unknown> = {
      id: record.id,
      uid,
      cropName: record.cropName,
      landAreaAcres: record.landAreaAcres,
      expenses: record.expenses,
      totalExpense: record.totalExpense,
      costPerAcre: record.costPerAcre,
      expectedIncome: record.expectedIncome,
      netProfitOrLoss: record.netProfitOrLoss,
      date: record.date,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    };
    if (record.season) payload.season = record.season;
    if (record.notes !== undefined) payload.notes = record.notes;

    await setDoc(
      doc(services.db, 'users', uid, 'cropExpenses', record.id),
      payload
    );
  } catch {
    // ignore
  }
}

export async function deleteCropExpenseFromCloud(
  uid: string,
  recordId: string
): Promise<void> {
  const services = getFirebaseServices();
  if (!services) return;
  try {
    await deleteDoc(doc(services.db, 'users', uid, 'cropExpenses', recordId));
  } catch {
    // ignore
  }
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
} | null> {
  const services = getFirebaseServices();
  if (!services) return null;

  try {
    const [calcSnap, expSnap, cropSnap] = await Promise.all([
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
    ]);

    return {
      savedCalculations: calcSnap.docs.map((d) => d.data() as SavedCalculation),
      generalExpenses: expSnap.docs.map((d) => d.data() as GeneralExpense),
      cropExpenses: cropSnap.docs.map((d) => d.data() as CropExpenseRecord),
    };
  } catch {
    return null;
  }
}
