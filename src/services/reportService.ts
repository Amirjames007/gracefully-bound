import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { FIELD_LIMITS, type ReportStatus, type SafetyReport } from '../types/models';
import { db, handleFirestoreError, OperationType } from './firebase';

export async function submitReport(params: {
  reporterUid: string;
  reportedUid: string;
  reason: string;
  details: string;
}): Promise<string> {
  const { reporterUid, reportedUid, reason, details } = params;
  if (reporterUid === reportedUid) {
    throw new Error('You cannot report your own profile.');
  }

  const newRef = doc(collection(db, 'reports'));
  const reportId = newRef.id;
  const path = `reports/${reportId}`;

  try {
    await setDoc(newRef, {
      reportId,
      reporterUid,
      reportedUid,
      reason: reason.trim().slice(0, 100),
      details: details.trim().slice(0, FIELD_LIMITS.reportDetailsMax),
      status: 'open' as ReportStatus,
      createdAt: serverTimestamp(),
    });
    return reportId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function mediatorListReports(maxResults = 100): Promise<SafetyReport[]> {
  const path = 'reports';
  try {
    const q = query(collection(db, 'reports'), limit(maxResults));
    const snap = await getDocs(q);
    const reports = snap.docs.map((d) => d.data() as SafetyReport);
    return reports.sort((a, b) => {
      const aTime = a.createdAt?.toMillis?.() ?? 0;
      const bTime = b.createdAt?.toMillis?.() ?? 0;
      return bTime - aTime;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function mediatorUpdateReportStatus(
  reportId: string,
  status: ReportStatus,
): Promise<void> {
  const path = `reports/${reportId}`;
  try {
    await updateDoc(doc(db, 'reports', reportId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
