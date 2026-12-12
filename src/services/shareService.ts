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
import type { ShareClick, ShareLink } from '../types/models';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

const PENDING_REF_KEY = 'cmp_pending_referral';
const SESSION_CLICK_PREFIX = 'cmp_ref_clicked_';
const SHARE_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export interface PendingReferral {
  clickId: string;
  shareCode: string;
  sharerUid: string;
}

function generateShareCode(length = 8): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let code = '';
  for (let i = 0; i < length; i++) {
    code += SHARE_CODE_ALPHABET[bytes[i] % SHARE_CODE_ALPHABET.length];
  }
  return code;
}

export function buildShareUrl(shareCode: string): string {
  const baseUrl = window.location.origin;
  return `${baseUrl}/?ref=${encodeURIComponent(shareCode)}`;
}

export function getPendingReferral(): PendingReferral | null {
  try {
    const raw = localStorage.getItem(PENDING_REF_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PendingReferral>;
    if (
      typeof parsed.clickId === 'string' &&
      typeof parsed.shareCode === 'string' &&
      typeof parsed.sharerUid === 'string'
    ) {
      return {
        clickId: parsed.clickId,
        shareCode: parsed.shareCode,
        sharerUid: parsed.sharerUid,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function clearPendingReferral(): void {
  try {
    localStorage.removeItem(PENDING_REF_KEY);
  } catch {
    // Ignore storage errors
  }
}

export async function getOrCreateShareLink(uid: string): Promise<ShareLink> {
  const path = `share_links/${uid}`;
  const ref = doc(db, 'share_links', uid);
  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      return existingSnap.data() as ShareLink;
    }

    const shareCode = generateShareCode(8);
    await setDoc(ref, {
      uid,
      shareCode,
      totalClicks: 0,
      totalSignups: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const createdSnap = await getDoc(ref);
    return createdSnap.data() as ShareLink;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function recordShareClickFromUrl(): Promise<void> {
  const params = new URLSearchParams(window.location.search);
  const rawCode = params.get('ref')?.trim().toUpperCase();
  if (!rawCode || !/^[A-Z0-9]{6,16}$/.test(rawCode)) {
    return;
  }

  try {
    if (sessionStorage.getItem(`${SESSION_CLICK_PREFIX}${rawCode}`)) {
      return;
    }
  } catch {
    // Continue if sessionStorage is restricted
  }

  try {
    const q = query(
      collection(db, 'share_links'),
      where('shareCode', '==', rawCode),
      limit(1),
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      return;
    }

    const sharerLink = snap.docs[0].data() as ShareLink;
    if (auth.currentUser?.uid === sharerLink.uid) {
      return;
    }

    const clickRef = doc(collection(db, 'share_clicks'));
    const clickId = clickRef.id;

    await setDoc(clickRef, {
      clickId,
      shareCode: sharerLink.shareCode,
      sharerUid: sharerLink.uid,
      clickedAt: serverTimestamp(),
      signedUpUid: '',
    });

    try {
      sessionStorage.setItem(`${SESSION_CLICK_PREFIX}${rawCode}`, clickId);
      localStorage.setItem(
        PENDING_REF_KEY,
        JSON.stringify({
          clickId,
          shareCode: sharerLink.shareCode,
          sharerUid: sharerLink.uid,
        } satisfies PendingReferral),
      );
    } catch {
      // Ignore storage errors
    }
  } catch (error) {
    console.error('Failed to record share click:', error);
  }
}

export async function markReferralSignedUp(clickId: string, newUid: string): Promise<void> {
  if (!clickId || !newUid) return;
  try {
    await updateDoc(doc(db, 'share_clicks', clickId), {
      signedUpUid: newUid,
    });
  } catch (error) {
    console.warn('Could not attribute share click signup:', error);
  } finally {
    clearPendingReferral();
  }
}

export async function getMyShareStats(uid: string): Promise<{
  shareLink: ShareLink;
  clicks: ShareClick[];
  totalClicks: number;
  totalSignups: number;
}> {
  const shareLink = await getOrCreateShareLink(uid);
  const path = 'share_clicks';

  try {
    const q = query(
      collection(db, 'share_clicks'),
      where('sharerUid', '==', uid),
      limit(200),
    );
    const snap = await getDocs(q);
    const clicks = snap.docs
      .map((d) => d.data() as ShareClick)
      .sort((a, b) => (b.clickedAt?.toMillis?.() ?? 0) - (a.clickedAt?.toMillis?.() ?? 0));

    const totalClicks = clicks.length;
    const totalSignups = clicks.filter((c) => c.signedUpUid.length > 0).length;

    if (shareLink.totalClicks !== totalClicks || shareLink.totalSignups !== totalSignups) {
      await updateDoc(doc(db, 'share_links', uid), {
        totalClicks,
        totalSignups,
        updatedAt: serverTimestamp(),
      });
      shareLink.totalClicks = totalClicks;
      shareLink.totalSignups = totalSignups;
    }

    return { shareLink, clicks, totalClicks, totalSignups };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function mediatorListShareStats(): Promise<{
  links: ShareLink[];
  clicks: ShareClick[];
}> {
  try {
    const [linksSnap, clicksSnap] = await Promise.all([
      getDocs(query(collection(db, 'share_links'), limit(200))),
      getDocs(query(collection(db, 'share_clicks'), limit(500))),
    ]);

    const links = linksSnap.docs.map((d) => d.data() as ShareLink);
    const clicks = clicksSnap.docs.map((d) => d.data() as ShareClick);
    return { links, clicks };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'share_links');
  }
}

export async function shareAppLink(shareUrl: string): Promise<'shared' | 'copied'> {
  const shareData: ShareData = {
    title: 'Christian Marriage — Gracefully Bound',
    text: 'Join Christian Marriage (Gracefully Bound) for private, mediator-verified matchmaking.',
    url: shareUrl,
  };

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share(shareData);
      return 'shared';
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') {
        throw err;
      }
    }
  }

  await navigator.clipboard.writeText(shareUrl);
  return 'copied';
}
