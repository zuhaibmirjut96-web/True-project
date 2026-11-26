import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  type User 
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  query, 
  orderBy, 
  serverTimestamp,
  deleteDoc
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { TelemetryState, OmniSenseReport } from '../types';

export type { User };

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Connect to the specific provisioned Firestore database
export const db = firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)'
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);

export function onAuthChanged(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}

export async function loginWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  const user = result.user;
  
  // Save or update user profile
  try {
    await setDoc(doc(db, 'users', user.uid), {
      uid: user.uid,
      email: user.email || '',
      displayName: user.displayName || 'Tactical Operator',
      photoURL: user.photoURL || '',
      lastLogin: new Date().toISOString(),
    }, { merge: true });
  } catch (err) {
    console.warn('Could not update user record in firestore:', err);
  }

  return user;
}

export async function logoutUser(): Promise<void> {
  await signOut(auth);
}

export const logoutFirebase = logoutUser;

export interface SavedSimulation {
  id: string;
  timestamp: string;
  scenarioDescription: string;
  impendingDecision?: string;
  locationType: string;
  threatTier: string;
  interceptApplied: boolean;
  telemetry: TelemetryState;
  report: OmniSenseReport;
}

export async function saveSimulationToCloud(
  userId: string,
  dataOrTelemetry: any,
  report?: OmniSenseReport,
  interceptApplied?: boolean
): Promise<string> {
  const simulationId = `sim_${Date.now()}`;
  const simulationRef = doc(db, 'users', userId, 'simulations', simulationId);

  let dataToSave: SavedSimulation;

  if (report !== undefined) {
    // Positional style
    dataToSave = {
      id: simulationId,
      timestamp: new Date().toISOString(),
      scenarioDescription: dataOrTelemetry.scenarioDescription,
      impendingDecision: dataOrTelemetry.impendingDecision,
      locationType: dataOrTelemetry.locationType,
      threatTier: report.telemetryScan.environmentalThreatTier,
      interceptApplied: Boolean(interceptApplied),
      telemetry: dataOrTelemetry,
      report,
    };
  } else {
    // Object style
    dataToSave = {
      id: simulationId,
      timestamp: new Date().toISOString(),
      scenarioDescription: dataOrTelemetry.scenarioDescription || dataOrTelemetry.telemetry?.scenarioDescription || '',
      impendingDecision: dataOrTelemetry.impendingDecision || dataOrTelemetry.telemetry?.impendingDecision || '',
      locationType: dataOrTelemetry.locationType || dataOrTelemetry.telemetry?.locationType || '',
      threatTier: dataOrTelemetry.threatTier || dataOrTelemetry.report?.telemetryScan?.environmentalThreatTier || 'NOMINAL',
      interceptApplied: Boolean(dataOrTelemetry.interceptApplied),
      telemetry: dataOrTelemetry.telemetry,
      report: dataOrTelemetry.report,
    };
  }

  await setDoc(simulationRef, {
    ...dataToSave,
    createdAt: serverTimestamp(),
  });

  return simulationId;
}

export async function loadUserSimulationsFromCloud(userId: string): Promise<SavedSimulation[]> {
  try {
    const simColl = collection(db, 'users', userId, 'simulations');
    const q = query(simColl, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);

    const items: SavedSimulation[] = [];
    snapshot.forEach((d) => {
      const raw = d.data() as SavedSimulation;
      items.push({
        ...raw,
        id: d.id,
      });
    });

    return items;
  } catch (e) {
    console.error('Error loading simulations from Firestore:', e);
    return [];
  }
}

export async function deleteSimulationFromCloud(firstArg: string, secondArg?: string): Promise<void> {
  const userId = secondArg || auth.currentUser?.uid || 'guest-operator';
  const simulationId = secondArg ? secondArg : firstArg;
  const actualUserId = secondArg ? firstArg : (auth.currentUser?.uid || 'guest-operator');

  const simDoc = doc(db, 'users', actualUserId, 'simulations', simulationId);
  await deleteDoc(simDoc);
}
