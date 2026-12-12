import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type {
  Gender,
  PrivateContact,
  ProfileFormInput,
  ProfileStatus,
  UserProfile,
} from '../types/models';
import { validateProfileInput } from '../utils/validation';
import { db, handleFirestoreError, OperationType } from './firebase';

export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? (snap.data() as UserProfile) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function getPrivateContact(uid: string): Promise<PrivateContact | null> {
  const path = `users/${uid}/private/contact`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'private', 'contact'));
    return snap.exists() ? (snap.data() as PrivateContact) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveProfileWithContact(params: {
  uid: string;
  email: string;
  input: ProfileFormInput;
  existingProfile: UserProfile | null;
  referredBy?: string;
}): Promise<void> {
  const { uid, email, input, existingProfile, referredBy = '' } = params;
  const validation = validateProfileInput(input);
  if (!validation.valid || !validation.normalizedWhatsApp) {
    const firstError = Object.values(validation.errors)[0] || 'Please fix the highlighted profile fields.';
    throw new Error(firstError);
  }

  const batch = writeBatch(db);
  const userRef = doc(db, 'users', uid);
  const contactRef = doc(db, 'users', uid, 'private', 'contact');

  const safeReferredBy = referredBy && referredBy !== uid ? referredBy : '';

  const baseProfile = {
    uid,
    email,
    fullName: input.fullName.trim(),
    gender: input.gender,
    age: input.age,
    height: input.height,
    education: input.education.trim(),
    city: input.city.trim(),
    occupation: input.occupation.trim(),
    maritalStatus: input.maritalStatus,
    caste: input.caste.trim(),
    aboutMe: input.aboutMe.trim(),
    profileStatus: existingProfile ? existingProfile.profileStatus : ('active' as ProfileStatus),
    referredBy: existingProfile ? (existingProfile.referredBy ?? '') : safeReferredBy,
    createdAt: existingProfile ? existingProfile.createdAt : serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (existingProfile) {
    batch.update(userRef, {
      fullName: baseProfile.fullName,
      gender: baseProfile.gender,
      age: baseProfile.age,
      height: baseProfile.height,
      education: baseProfile.education,
      city: baseProfile.city,
      occupation: baseProfile.occupation,
      maritalStatus: baseProfile.maritalStatus,
      caste: baseProfile.caste,
      aboutMe: baseProfile.aboutMe,
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.set(userRef, baseProfile);
  }

  batch.set(contactRef, {
    whatsappNumber: validation.normalizedWhatsApp,
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }
}

/**
 * Fetches ONLY active profiles of the opposite gender to the signed-in user.
 */
export async function listOppositeGenderActiveProfiles(
  userGender: Gender,
  currentUid: string,
  maxResults = 80,
): Promise<UserProfile[]> {
  const targetGender: Gender = userGender === 'Male' ? 'Female' : 'Male';
  const path = 'users';
  try {
    const q = query(
      collection(db, 'users'),
      where('profileStatus', '==', 'active'),
      where('gender', '==', targetGender),
      limit(maxResults),
    );
    const snap = await getDocs(q);
    const profiles = snap.docs
      .map((d) => d.data() as UserProfile)
      .filter((p) => p.uid !== currentUid && p.gender === targetGender);
    return profiles.sort((a, b) => {
      const aTime = a.updatedAt?.toMillis?.() ?? 0;
      const bTime = b.updatedAt?.toMillis?.() ?? 0;
      return bTime - aTime;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function mediatorListAllProfiles(maxResults = 120): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const q = query(collection(db, 'users'), limit(maxResults));
    const snap = await getDocs(q);
    const profiles = snap.docs.map((d) => d.data() as UserProfile);
    return profiles.sort((a, b) => {
      const aTime = a.createdAt?.toMillis?.() ?? 0;
      const bTime = b.createdAt?.toMillis?.() ?? 0;
      return bTime - aTime;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function mediatorUpdateProfileModeration(
  targetUid: string,
  updates: Partial<
    Pick<
      UserProfile,
      | 'fullName'
      | 'gender'
      | 'age'
      | 'height'
      | 'education'
      | 'city'
      | 'occupation'
      | 'maritalStatus'
      | 'caste'
      | 'aboutMe'
      | 'profileStatus'
    >
  >,
): Promise<void> {
  const path = `users/${targetUid}`;
  try {
    await updateDoc(doc(db, 'users', targetUid), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
