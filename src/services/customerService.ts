import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import { CustomerProfile, CustomerRegistrationInput } from '../types';

function sanitizeString(val: string, maxLen: number): string {
  return (val || '').trim().slice(0, maxLen);
}

function timestampToIso(value: unknown): string | undefined {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  return undefined;
}

function mapDocToCustomerProfile(uid: string, d: Record<string, unknown>): CustomerProfile {
  return {
    uid: String(d.uid || uid),
    fullName: String(d.fullName || ''),
    mobileNumber: String(d.mobileNumber || ''),
    email: String(d.email || ''),
    businessName: String(d.businessName || ''),
    businessType: String(d.businessType || 'Restaurant'),
    gstNumber: String(d.gstNumber || ''),
    businessAddress: String(d.businessAddress || ''),
    city: String(d.city || ''),
    state: String(d.state || ''),
    pinCode: String(d.pinCode || ''),
    createdAtIso: timestampToIso(d.createdAt),
    updatedAtIso: timestampToIso(d.updatedAt),
  };
}

export function formatFirebaseAuthError(error: unknown): string {
  const errObj = error as { code?: string; message?: string };
  const code = errObj?.code || '';
  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account with this email address already exists. Please log in instead.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'Password must be at least 8 characters and include both a letter and a number.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email address or password. Please check your credentials and try again.';
    case 'auth/too-many-requests':
      return 'Too many login attempts. Please wait a few minutes or reset your password.';
    case 'auth/operation-not-allowed':
      return 'This sign-in method is not yet enabled in Firebase Console (Authentication → Sign-in method). Please enable it to continue.';
    case 'auth/popup-blocked':
      return 'Sign-in popup was blocked by your browser. Please allow popups for this site and try again.';
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'Google sign-in window was closed before completing. Please try again.';
    case 'auth/unauthorized-domain':
      return 'This domain is not yet authorized in Firebase Console (Authentication → Settings → Authorized domains).';
    case 'auth/account-exists-with-different-credential':
      return 'An account already exists with this email using a different sign-in method. Please log in with that method first.';
    case 'auth/network-request-failed':
      return 'Network error while reaching authentication service. Please check your internet connection.';
    default:
      if (errObj?.message) {
        if (errObj.message.includes('{')) {
          return 'Could not save your customer profile due to permissions or validation rules. Please verify all fields.';
        }
        return errObj.message;
      }
      return 'Authentication could not be completed. Please try again.';
  }
}

export async function registerCustomerAccount(
  input: CustomerRegistrationInput
): Promise<CustomerProfile> {
  await setPersistence(auth, browserLocalPersistence);
  const email = sanitizeString(input.email, 120).toLowerCase();
  const fullName = sanitizeString(input.fullName, 100);
  const mobileNumber = sanitizeString(input.mobileNumber, 20);
  const businessName = sanitizeString(input.businessName, 120);
  const businessType = sanitizeString(input.businessType || 'Restaurant', 60);
  const gstNumber = sanitizeString(input.gstNumber || '', 20).toUpperCase();
  const businessAddress = sanitizeString(input.businessAddress, 300);
  const city = sanitizeString(input.city, 80);
  const state = sanitizeString(input.state, 80);
  const pinCode = sanitizeString(input.pinCode, 6);

  const credential = await createUserWithEmailAndPassword(auth, email, input.password);
  const uid = credential.user.uid;

  try {
    await updateProfile(credential.user, { displayName: fullName });
  } catch {
    // Non-fatal if displayName update is skipped
  }

  try {
    await sendEmailVerification(credential.user);
  } catch {
    // Non-fatal when email verification delivery is unavailable
  }

  const profilePath = `customers/${uid}`;
  try {
    await setDoc(doc(db, 'customers', uid), {
      uid,
      fullName,
      mobileNumber,
      email,
      businessName,
      businessType,
      gstNumber,
      businessAddress,
      city,
      state,
      pinCode,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, profilePath);
  }

  return {
    uid,
    fullName,
    mobileNumber,
    email,
    businessName,
    businessType,
    gstNumber,
    businessAddress,
    city,
    state,
    pinCode,
    createdAtIso: new Date().toISOString(),
    updatedAtIso: new Date().toISOString(),
  };
}

export async function loginCustomerAccount(
  email: string,
  password: string,
  rememberSession: boolean
): Promise<{ uid: string; email: string | null; profile: CustomerProfile | null }> {
  await setPersistence(
    auth,
    rememberSession ? browserLocalPersistence : browserSessionPersistence
  );
  const cleanEmail = sanitizeString(email, 120).toLowerCase();
  const credential = await signInWithEmailAndPassword(auth, cleanEmail, password);
  const profile = await fetchCustomerProfile(credential.user.uid);
  return {
    uid: credential.user.uid,
    email: credential.user.email,
    profile,
  };
}

export async function loginOrSignUpCustomerWithGoogle(
  rememberSession = true
): Promise<{
  uid: string;
  email: string | null;
  displayName: string | null;
  profile: CustomerProfile | null;
}> {
  await setPersistence(
    auth,
    rememberSession ? browserLocalPersistence : browserSessionPersistence
  );
  googleProvider.setCustomParameters({ prompt: 'select_account' });
  const credential = await signInWithPopup(auth, googleProvider);
  let profile: CustomerProfile | null = null;
  try {
    profile = await fetchCustomerProfile(credential.user.uid);
  } catch {
    profile = null;
  }
  return {
    uid: credential.user.uid,
    email: credential.user.email,
    displayName: credential.user.displayName,
    profile,
  };
}

export async function sendCustomerPasswordReset(email: string): Promise<void> {
  const cleanEmail = sanitizeString(email, 120).toLowerCase();
  await sendPasswordResetEmail(auth, cleanEmail);
}

export async function logoutCustomerAccount(): Promise<void> {
  await signOut(auth);
}

export async function fetchCustomerProfile(uid: string): Promise<CustomerProfile | null> {
  const path = `customers/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'customers', uid));
    if (!snap.exists()) return null;
    return mapDocToCustomerProfile(uid, snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function updateCustomerProfile(
  uid: string,
  updates: {
    fullName: string;
    mobileNumber: string;
    businessName: string;
    businessType: string;
    gstNumber: string;
    businessAddress: string;
    city: string;
    state: string;
    pinCode: string;
  }
): Promise<CustomerProfile> {
  const path = `customers/${uid}`;
  const fullName = sanitizeString(updates.fullName, 100);
  const mobileNumber = sanitizeString(updates.mobileNumber, 20);
  const businessName = sanitizeString(updates.businessName, 120);
  const businessType = sanitizeString(updates.businessType || 'Restaurant', 60);
  const gstNumber = sanitizeString(updates.gstNumber || '', 20).toUpperCase();
  const businessAddress = sanitizeString(updates.businessAddress, 300);
  const city = sanitizeString(updates.city, 80);
  const state = sanitizeString(updates.state, 80);
  const pinCode = sanitizeString(updates.pinCode, 6);

  try {
    await updateDoc(doc(db, 'customers', uid), {
      fullName,
      mobileNumber,
      businessName,
      businessType,
      gstNumber,
      businessAddress,
      city,
      state,
      pinCode,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }

  const fresh = await fetchCustomerProfile(uid);
  if (!fresh) {
    throw new Error('Profile could not be reloaded after saving.');
  }
  return fresh;
}

export async function fetchAllCustomersForAdmin(): Promise<CustomerProfile[]> {
  const path = 'customers';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(250));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) =>
      mapDocToCustomerProfile(docSnap.id, docSnap.data() as Record<string, unknown>)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
