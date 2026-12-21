import {
  collection,
  getDocs,
  query,
  where,
  orderBy,
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db, isFirebaseConfigured, APP_MODE } from '../firebase/client.js';
import { DRAFT_PROPERTIES } from '../data/properties.js';

const COLLECTION = 'projects';
const DEMO_KEY = 'dhf_demo_preview';

export function isDemoPreviewMode() {
  // In strict production build mode, never expose demo showcase data via URL params
  if (APP_MODE === 'production') return false;
  const params = new URLSearchParams(window.location.search);
  const q = params.get('preview');
  if (q === 'demo') {
    sessionStorage.setItem(DEMO_KEY, '1');
    return true;
  }
  if (q === 'live') {
    sessionStorage.removeItem(DEMO_KEY);
    return false;
  }
  return sessionStorage.getItem(DEMO_KEY) === '1';
}

export function setDemoPreviewMode(enabled) {
  if (APP_MODE === 'production') return;
  const url = new URL(window.location.href);
  if (enabled) {
    sessionStorage.setItem(DEMO_KEY, '1');
    url.searchParams.set('preview', 'demo');
  } else {
    sessionStorage.removeItem(DEMO_KEY);
    url.searchParams.delete('preview');
  }
  window.location.href = url.toString();
}

export async function fetchProjects({ includeDrafts = false } = {}) {
  const allowDrafts = APP_MODE !== 'production' || includeDrafts || isDemoPreviewMode();

  if (!isFirebaseConfigured || !db) {
    if (APP_MODE === 'production') return [];
    return allowDrafts
      ? DRAFT_PROPERTIES
      : DRAFT_PROPERTIES.filter((p) => p.status === 'published');
  }

  try {
    const q = allowDrafts
      ? query(collection(db, COLLECTION), orderBy('createdAt', 'desc'))
      : query(
          collection(db, COLLECTION),
          where('status', '==', 'published'),
          orderBy('createdAt', 'desc')
        );
    const snap = await getDocs(q);
    if (snap.empty) {
      return allowDrafts ? DRAFT_PROPERTIES : [];
    }
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (err) {
    console.warn('Firestore fetchProjects fallback:', err.message);
    return allowDrafts ? DRAFT_PROPERTIES : [];
  }
}

export async function fetchProjectByRef(refId, { includeDrafts = false } = {}) {
  if (!refId) return null;
  const allowDrafts = APP_MODE !== 'production' || includeDrafts || isDemoPreviewMode();

  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDoc(doc(db, COLLECTION, refId));
      if (snap.exists()) {
        const data = { id: snap.id, ...snap.data() };
        if (data.status === 'published' || allowDrafts) return data;
      }
    } catch (err) {
      console.warn('Firestore fetchProjectByRef fallback:', err.message);
    }
  }

  if (APP_MODE === 'production') return null;
  const found =
    DRAFT_PROPERTIES.find((p) => p.refId.toLowerCase() === refId.toLowerCase()) || null;
  if (!found) return null;
  return found.status === 'published' || allowDrafts ? found : null;
}

export async function saveProject(projectData, actorUid = '') {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured. Add VITE_FIREBASE_* env vars to save live projects.');
  }
  const ref = doc(db, COLLECTION, projectData.refId);
  await setDoc(
    ref,
    {
      ...projectData,
      updatedAt: serverTimestamp(),
      createdAt: projectData.createdAt || serverTimestamp(),
    },
    { merge: true }
  );

  await addDoc(collection(db, 'auditLogs'), {
    action: 'PROJECT_SAVED',
    refId: projectData.refId,
    status: projectData.status,
    actorUid,
    createdAt: serverTimestamp(),
  }).catch(() => {});

  return projectData.refId;
}

export async function removeProject(refId, actorUid = '') {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase is not configured.');
  }
  await deleteDoc(doc(db, COLLECTION, refId));
  await addDoc(collection(db, 'auditLogs'), {
    action: 'PROJECT_DELETED',
    refId,
    actorUid,
    createdAt: serverTimestamp(),
  }).catch(() => {});
}

export async function fetchProjectConfidential(refId) {
  if (!isFirebaseConfigured || !db || !refId) return null;
  const snap = await getDoc(doc(db, COLLECTION, refId, 'confidential', 'details'));
  return snap.exists() ? snap.data() : null;
}

export async function saveProjectConfidential(refId, confidentialData) {
  if (!isFirebaseConfigured || !db || !refId) {
    throw new Error('Firebase is not configured.');
  }
  await setDoc(
    doc(db, COLLECTION, refId, 'confidential', 'details'),
    {
      ...confidentialData,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}
