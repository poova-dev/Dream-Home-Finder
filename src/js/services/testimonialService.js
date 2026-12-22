import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { db, storage, isFirebaseConfigured } from '../firebase/client.js';

const COLLECTION = 'testimonials';
const LOCAL_KEY = 'dhf_testimonials_preview';

function readLocal() {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLocal(items) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(items.slice(0, 100)));
}

/**
 * Convert a YouTube or Vimeo watch/share URL into an embeddable URL.
 * Returns null if the URL is a direct video file (.mp4/.webm/.ogg) or unknown.
 */
export function getEmbedVideoUrl(rawUrl = '') {
  const url = String(rawUrl).trim();
  if (!url) return null;

  // YouTube
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
  );
  if (ytMatch) {
    return `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0`;
  }

  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  }

  return null;
}

export function isDirectVideoUrl(rawUrl = '') {
  return /\.(mp4|webm|ogg)(\?.*)?$/i.test(String(rawUrl).trim()) ||
    String(rawUrl).includes('firebasestorage.googleapis.com');
}

export async function fetchTestimonials({ includeDrafts = false } = {}) {
  if (isFirebaseConfigured && db) {
    const col = collection(db, COLLECTION);
    const q = includeDrafts
      ? query(col, orderBy('createdAt', 'desc'))
      : query(
          col,
          where('status', '==', 'published'),
          where('consentVideo', '==', true),
          orderBy('createdAt', 'desc')
        );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }

  const all = readLocal();
  if (includeDrafts) return all;
  return all.filter((t) => t.status === 'published' && t.consentVideo === true);
}

export async function saveTestimonial(payload, existingId = null) {
  const consentVideo = Boolean(payload.consentVideo);
  const consentName = Boolean(payload.consentName);
  const consentProject = Boolean(payload.consentProject);
  const consentPhoto = Boolean(payload.consentPhoto);

  // Enforce consent gate: cannot publish without explicit customer consent
  const status = payload.status === 'published' && consentVideo ? 'published' : 'draft';

  const record = {
    customerName: (payload.customerName || '').trim().slice(0, 100),
    projectName: (payload.projectName || '').trim().slice(0, 120),
    videoUrl: (payload.videoUrl || '').trim().slice(0, 500),
    photoUrl: (payload.photoUrl || '').trim().slice(0, 500),
    quoteEn: (payload.quoteEn || '').trim().slice(0, 500),
    quoteTa: (payload.quoteTa || '').trim().slice(0, 500),
    consentVideo,
    consentName,
    consentProject,
    consentPhoto,
    status,
    updatedAtIso: new Date().toISOString(),
  };

  if (isFirebaseConfigured && db) {
    if (existingId) {
      await updateDoc(doc(db, COLLECTION, existingId), {
        ...record,
        updatedAt: serverTimestamp(),
      });
      return { id: existingId, ...record };
    }
    const created = await addDoc(collection(db, COLLECTION), {
      ...record,
      createdAtIso: new Date().toISOString(),
      createdAt: serverTimestamp(),
    });
    return { id: created.id, ...record };
  }

  const items = readLocal();
  if (existingId) {
    const next = items.map((item) =>
      item.id === existingId ? { ...item, ...record } : item
    );
    writeLocal(next);
    return { id: existingId, ...record };
  }
  const saved = {
    id: `STORY-${Date.now()}`,
    createdAtIso: new Date().toISOString(),
    ...record,
  };
  items.unshift(saved);
  writeLocal(items);
  return saved;
}

export async function removeTestimonial(id) {
  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, COLLECTION, id));
    return;
  }
  writeLocal(readLocal().filter((t) => t.id !== id));
}

export function uploadTestimonialFile(file, kind = 'video', onProgress) {
  return new Promise((resolve, reject) => {
    if (!isFirebaseConfigured || !storage) {
      reject(
        new Error(
          'Firebase Storage is not configured. Paste a YouTube/Vimeo/MP4 URL or configure Firebase to upload files directly.'
        )
      );
      return;
    }

    const maxBytes = kind === 'video' ? 100 * 1024 * 1024 : 10 * 1024 * 1024;
    if (file.size > maxBytes) {
      reject(new Error(`File exceeds maximum size (${kind === 'video' ? '100 MB' : '10 MB'}).`));
      return;
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const storageRef = ref(storage, `testimonials/${kind}s/${Date.now()}-${safeName}`);
    const task = uploadBytesResumable(storageRef, file);

    task.on(
      'state_changed',
      (snap) => {
        if (onProgress && snap.totalBytes > 0) {
          onProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100));
        }
      },
      (err) => reject(err),
      async () => {
        const url = await getDownloadURL(task.snapshot.ref);
        resolve(url);
      }
    );
  });
}
