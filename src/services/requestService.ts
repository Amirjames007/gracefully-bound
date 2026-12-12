import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  FIELD_LIMITS,
  type ConnectionRequest,
  type RequestStatus,
  type UserProfile,
} from '../types/models';
import { db, handleFirestoreError, OperationType } from './firebase';

export function buildDeterministicRequestId(senderUid: string, receiverUid: string): string {
  return `${senderUid}_${receiverUid}`;
}

export async function createConnectionRequest(params: {
  sender: UserProfile;
  receiver: UserProfile;
}): Promise<ConnectionRequest> {
  const { sender, receiver } = params;
  if (sender.uid === receiver.uid) {
    throw new Error('You cannot send a connection request to your own profile.');
  }

  const requestId = buildDeterministicRequestId(sender.uid, receiver.uid);
  const path = `connection_requests/${requestId}`;
  const docRef = doc(db, 'connection_requests', requestId);

  try {
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists()) {
      throw new Error('You have already sent a connection request to this profile.');
    }

    await setDoc(docRef, {
      requestId,
      senderUid: sender.uid,
      senderName: sender.fullName,
      senderCity: sender.city,
      receiverUid: receiver.uid,
      receiverName: receiver.fullName,
      receiverCity: receiver.city,
      status: 'pending' as RequestStatus,
      mediatorNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const createdSnap = await getDoc(docRef);
    return createdSnap.data() as ConnectionRequest;
  } catch (error) {
    if (error instanceof Error && error.message.includes('already sent')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listSentRequests(senderUid: string): Promise<ConnectionRequest[]> {
  const path = 'connection_requests';
  try {
    const q = query(
      collection(db, 'connection_requests'),
      where('senderUid', '==', senderUid),
      limit(100),
    );
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => d.data() as ConnectionRequest);
    return list.sort((a, b) => {
      const aTime = a.createdAt?.toMillis?.() ?? 0;
      const bTime = b.createdAt?.toMillis?.() ?? 0;
      return bTime - aTime;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function mediatorListAllRequests(maxResults = 150): Promise<ConnectionRequest[]> {
  const path = 'connection_requests';
  try {
    const q = query(collection(db, 'connection_requests'), limit(maxResults));
    const snap = await getDocs(q);
    const list = snap.docs.map((d) => d.data() as ConnectionRequest);
    return list.sort((a, b) => {
      const aTime = a.createdAt?.toMillis?.() ?? 0;
      const bTime = b.createdAt?.toMillis?.() ?? 0;
      return bTime - aTime;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function mediatorUpdateRequest(
  requestId: string,
  status: RequestStatus,
  mediatorNotes: string,
): Promise<void> {
  const trimmedNotes = mediatorNotes.trim().slice(0, FIELD_LIMITS.mediatorNotesMax);
  const path = `connection_requests/${requestId}`;
  try {
    await updateDoc(doc(db, 'connection_requests', requestId), {
      status,
      mediatorNotes: trimmedNotes,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
