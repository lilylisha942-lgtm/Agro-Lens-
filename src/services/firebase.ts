import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  signOut,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { CalendarTask, FarmerProfile, LanguageCode, ScanRecord } from '../types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const OperationType = {
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
} as const;

export type OperationTypeValue = (typeof OperationType)[keyof typeof OperationType];

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationTypeValue;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationTypeValue,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export function mapAuthError(error: unknown): string {
  const code = (error as { code?: string })?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please verify your credentials and try again.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please sign in instead.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters long.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a moment before trying again.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completion.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not yet enabled in your Firebase Authentication Console. You can sign in immediately with Google, or enable Email/Password under Firebase Console > Authentication > Sign-in method.';
    case 'auth/network-request-failed':
      return 'Network error while contacting authentication service. Please check your connection.';
    default:
      return error instanceof Error ? error.message : 'Authentication failed. Please try again.';
  }
}

export async function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function signInWithEmail(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function registerWithEmail(name: string, email: string, password: string) {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  if (name.trim()) {
    await updateProfile(cred.user, { displayName: name.trim().slice(0, 120) });
  }
  return cred;
}

export async function resetPassword(email: string) {
  return sendPasswordResetEmail(auth, email.trim());
}

export async function logoutUser() {
  return signOut(auth);
}

function toIsoString(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') {
    return value;
  }
  return new Date().toISOString();
}

export async function ensureFarmerProfile(user: User): Promise<FarmerProfile> {
  const profileRef = doc(db, 'users', user.uid);
  const path = `users/${user.uid}`;
  try {
    const snap = await getDoc(profileRef);
    if (snap.exists()) {
      const data = snap.data() as FarmerProfile;
      return {
        uid: data.uid,
        displayName: data.displayName || user.displayName || 'Farmer',
        email: data.email || user.email || '',
        farmName: data.farmName || '',
        locationName: data.locationName || '',
        preferredLanguage: data.preferredLanguage || 'en',
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    }

    const fallbackName = (user.displayName || user.email?.split('@')[0] || 'Farmer').slice(0, 120);
    const newProfile = {
      uid: user.uid,
      displayName: fallbackName,
      email: (user.email || '').slice(0, 200),
      farmName: '',
      locationName: '',
      preferredLanguage: 'en' as LanguageCode,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(profileRef, newProfile);
    return {
      uid: user.uid,
      displayName: fallbackName,
      email: user.email || '',
      farmName: '',
      locationName: '',
      preferredLanguage: 'en',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateFarmerProfile(
  uid: string,
  updates: Partial<Pick<FarmerProfile, 'displayName' | 'farmName' | 'locationName' | 'preferredLanguage'>>
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const cleanUpdates: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (typeof updates.displayName === 'string' && updates.displayName.trim()) {
      cleanUpdates.displayName = updates.displayName.trim().slice(0, 120);
    }
    if (typeof updates.farmName === 'string') {
      cleanUpdates.farmName = updates.farmName.trim().slice(0, 140);
    }
    if (typeof updates.locationName === 'string') {
      cleanUpdates.locationName = updates.locationName.trim().slice(0, 140);
    }
    if (updates.preferredLanguage) {
      cleanUpdates.preferredLanguage = updates.preferredLanguage;
    }
    await updateDoc(doc(db, 'users', uid), cleanUpdates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function loadUserScans(uid: string): Promise<ScanRecord[]> {
  const path = `users/${uid}/scans`;
  try {
    const q = query(
      collection(db, 'users', uid, 'scans'),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: String(data.userId || uid),
        scanType: data.scanType === 'soil' ? 'soil' : 'leaf',
        predictedClass: String(data.predictedClass || ''),
        displayLabel: String(data.displayLabel || ''),
        status: data.status === 'unhealthy' ? 'unhealthy' : 'healthy',
        confidence: Number(data.confidence ?? 0),
        engine: String(data.engine || 'gemini_vision'),
        summary: String(data.summary || ''),
        symptoms: Array.isArray(data.symptoms) ? data.symptoms.map(String) : [],
        recommendations: Array.isArray(data.recommendations) ? data.recommendations.map(String) : [],
        preventiveMeasures: Array.isArray(data.preventiveMeasures)
          ? data.preventiveMeasures.map(String)
          : [],
        imageThumbnail: typeof data.imageThumbnail === 'string' ? data.imageThumbnail : undefined,
        createdAt: toIsoString(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveScanRecord(
  uid: string,
  scan: Omit<ScanRecord, 'id' | 'userId' | 'createdAt'>
): Promise<ScanRecord> {
  const scanId = `scan_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `users/${uid}/scans/${scanId}`;
  try {
    const payload: Record<string, unknown> = {
      id: scanId,
      userId: uid,
      scanType: scan.scanType,
      predictedClass: scan.predictedClass.slice(0, 100),
      displayLabel: scan.displayLabel.slice(0, 120),
      status: scan.status,
      confidence: Math.max(0, Math.min(100, Number(scan.confidence) || 0)),
      engine: (scan.engine || 'gemini_vision').slice(0, 60),
      summary: (scan.summary || '').slice(0, 1500),
      symptoms: (scan.symptoms || []).slice(0, 8).map((s) => s.slice(0, 500)),
      recommendations: (scan.recommendations || []).slice(0, 8).map((s) => s.slice(0, 500)),
      preventiveMeasures: (scan.preventiveMeasures || []).slice(0, 8).map((s) => s.slice(0, 500)),
      createdAt: serverTimestamp(),
    };
    if (scan.imageThumbnail && scan.imageThumbnail.length <= 190000) {
      payload.imageThumbnail = scan.imageThumbnail;
    }
    await setDoc(doc(db, 'users', uid, 'scans', scanId), payload);
    return {
      ...scan,
      id: scanId,
      userId: uid,
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteScanRecord(uid: string, scanId: string): Promise<void> {
  const path = `users/${uid}/scans/${scanId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'scans', scanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadUserTasks(uid: string): Promise<CalendarTask[]> {
  const path = `users/${uid}/tasks`;
  try {
    const q = query(
      collection(db, 'users', uid, 'tasks'),
      where('userId', '==', uid),
      orderBy('taskDate', 'asc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: String(data.userId || uid),
        title: String(data.title || ''),
        taskDate: String(data.taskDate || ''),
        category: (data.category || 'general') as CalendarTask['category'],
        description: String(data.description || ''),
        completed: Boolean(data.completed),
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCalendarTask(
  uid: string,
  task: Omit<CalendarTask, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
): Promise<CalendarTask> {
  const taskId = `task_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `users/${uid}/tasks/${taskId}`;
  try {
    const payload = {
      id: taskId,
      userId: uid,
      title: task.title.trim().slice(0, 140),
      taskDate: task.taskDate.slice(0, 32),
      category: task.category,
      description: task.description.trim().slice(0, 1000),
      completed: Boolean(task.completed),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'users', uid, 'tasks', taskId), payload);
    return {
      ...task,
      id: taskId,
      userId: uid,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCalendarTask(
  uid: string,
  taskId: string,
  updates: Partial<Pick<CalendarTask, 'title' | 'taskDate' | 'category' | 'description' | 'completed'>>
): Promise<void> {
  const path = `users/${uid}/tasks/${taskId}`;
  try {
    const payload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (typeof updates.title === 'string') payload.title = updates.title.trim().slice(0, 140);
    if (typeof updates.taskDate === 'string') payload.taskDate = updates.taskDate.slice(0, 32);
    if (updates.category) payload.category = updates.category;
    if (typeof updates.description === 'string') payload.description = updates.description.trim().slice(0, 1000);
    if (typeof updates.completed === 'boolean') payload.completed = updates.completed;
    await updateDoc(doc(db, 'users', uid, 'tasks', taskId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCalendarTask(uid: string, taskId: string): Promise<void> {
  const path = `users/${uid}/tasks/${taskId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'tasks', taskId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
