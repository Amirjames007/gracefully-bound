import { Capacitor } from '@capacitor/core';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import {
  deleteUser,
  GoogleAuthProvider,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  signInWithCredential,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { collection, deleteDoc, doc, getDocs, query, where } from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './firebase';

async function getNativeGoogleCredential() {
  const result = await FirebaseAuthentication.signInWithGoogle();
  const idToken = result.credential?.idToken;
  if (!idToken) {
    throw new Error('Google Sign-In did not return an ID token.');
  }
  return GoogleAuthProvider.credential(idToken);
}

export async function signInWithGoogle(): Promise<User> {
  if (Capacitor.isNativePlatform()) {
    const credential = await getNativeGoogleCredential();
    const userCredential = await signInWithCredential(auth, credential);
    return userCredential.user;
  }
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutUser(): Promise<void> {
  if (Capacitor.isNativePlatform()) {
    await FirebaseAuthentication.signOut();
  }
  await signOut(auth);
}

/**
 * Self-service account deletion: deletes ONLY the currently signed-in user's own
 * connection requests, private contact doc, share link doc, public profile doc,
 * and Firebase Auth account. Mediators never have access to delete user accounts.
 */
export async function deleteOwnAccount(): Promise<void> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('You must be signed in to delete your account.');
  }
  const uid = user.uid;

  try {
    if (Capacitor.isNativePlatform()) {
      const credential = await getNativeGoogleCredential();
      await reauthenticateWithCredential(user, credential);
    } else {
      await reauthenticateWithPopup(user, googleProvider);
    }
  } catch (reauthError) {
    const rawCode = (reauthError as { code?: unknown })?.code;
    const code = typeof rawCode === 'string' ? rawCode : String(rawCode ?? '');
    const rawMessage = (reauthError as { message?: unknown })?.message;
    const message = typeof rawMessage === 'string' ? rawMessage : '';
    if (
      code === 'auth/popup-closed-by-user' ||
      code === 'auth/cancelled-popup-request' ||
      (Capacitor.isNativePlatform() &&
        (code.toLowerCase().includes('cancel') || message.toLowerCase().includes('cancel')))
    ) {
      throw new Error('Account deletion cancelled. Please confirm with Google Sign-In to proceed.');
    }
    throw reauthError;
  }

  try {
    const ownRequestsSnap = await getDocs(
      query(collection(db, 'connection_requests'), where('senderUid', '==', uid)),
    );
    await Promise.all(ownRequestsSnap.docs.map((reqDoc) => deleteDoc(reqDoc.ref)));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'connection_requests');
  }

  try {
    await deleteDoc(doc(db, 'users', uid, 'private', 'contact'));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}/private/contact`);
  }

  try {
    await deleteDoc(doc(db, 'share_links', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `share_links/${uid}`);
  }

  try {
    await deleteDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}`);
  }

  await deleteUser(user);
}
