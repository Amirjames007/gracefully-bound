import { doc, getDoc } from 'firebase/firestore';
import type { MediatorRecord } from '../types/models';
import { db } from './firebase';

/**
 * Checks mediator status exclusively via existence of the `mediators/{uid}`
 * document in Firestore. Never uses a hardcoded email in client code.
 */
export async function checkIsMediator(uid: string): Promise<MediatorRecord | null> {
  if (!uid) return null;
  try {
    const snap = await getDoc(doc(db, 'mediators', uid));
    if (!snap.exists()) {
      return null;
    }
    return snap.data() as MediatorRecord;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    if (message.includes('permission-denied') || message.includes('Missing or insufficient permissions')) {
      return null;
    }
    return null;
  }
}
