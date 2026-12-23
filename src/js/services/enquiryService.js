import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  doc,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db, isFirebaseConfigured, APP_MODE } from '../firebase/client.js';

const LEADS_COLLECTION = 'leads';
const VISITS_COLLECTION = 'siteVisits';
const LOCAL_LEADS_KEY = 'dhf_local_leads_preview';
const LOCAL_VISITS_KEY = 'dhf_local_visits_preview';
const RATE_LIMIT_KEY = 'dhf_last_submit_ts';
const COOLDOWN_MS = 8000;

export const LEAD_STATUSES = [
  'new',
  'contacted',
  'interested',
  'site-visit-scheduled',
  'site-visit-completed',
  'negotiation',
  'closed',
  'lost',
];

export function buildWhatsAppUrl(messageText) {
  const phone = '916385633681';
  return `https://wa.me/${phone}?text=${encodeURIComponent(messageText)}`;
}

function generateScopedToken() {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function submitEnquiry(payload) {
  if (payload.honeypot) {
    throw new Error('Submission rejected.');
  }

  const lastTs = Number(sessionStorage.getItem(RATE_LIMIT_KEY) || '0');
  if (Date.now() - lastTs < COOLDOWN_MS) {
    const err = new Error('RATE_LIMITED');
    err.code = 'RATE_LIMITED';
    throw err;
  }

  const phoneClean = (payload.phone || '').replace(/[^\d+\s-]/g, '').trim();
  if (!payload.fullName || phoneClean.length < 8 || !payload.consent) {
    const err = new Error('VALIDATION_ERROR');
    err.code = 'VALIDATION_ERROR';
    throw err;
  }

  const brochureAccessToken = generateScopedToken();
  const nowIso = new Date().toISOString();
  const record = {
    type: payload.type || 'buyer',
    fullName: payload.fullName.trim().slice(0, 120),
    phone: phoneClean.slice(0, 25),
    email: (payload.email || '').trim().slice(0, 120),
    district: (payload.district || '').trim().slice(0, 60),
    preferredCorridor: (payload.preferredCorridor || '').slice(0, 80),
    budget: (payload.budget || '').slice(0, 60),
    projectRef: (payload.projectRef || '').trim().slice(0, 40),
    enquirySource: (payload.enquirySource || window.location.pathname).slice(0, 120),
    visitDate: (payload.visitDate || '').slice(0, 30),
    landLocation: (payload.landLocation || '').slice(0, 160),
    landExtent: (payload.landExtent || '').slice(0, 80),
    landType: (payload.landType || '').slice(0, 80),
    message: (payload.message || '').trim().slice(0, 1000),
    consent: true,
    status: 'new',
    brochureAuthorized: false,
    brochureRevoked: false,
    brochureAccessToken,
    createdAtIso: nowIso,
  };

  sessionStorage.setItem(RATE_LIMIT_KEY, String(Date.now()));

  if (isFirebaseConfigured && db) {
    const docRef = await addDoc(collection(db, LEADS_COLLECTION), {
      ...record,
      createdAt: serverTimestamp(),
    });
    return { id: docRef.id, mode: 'firebase', ...record };
  }

  if (APP_MODE === 'production') {
    throw new Error('Firebase is not configured for production enquiry submission.');
  }

  const existing = JSON.parse(localStorage.getItem(LOCAL_LEADS_KEY) || '[]');
  const localId = `PREVIEW-${Date.now()}`;
  const saved = { id: localId, mode: 'local-preview', statusHistory: [{ status: 'new', at: nowIso }], ...record };
  existing.unshift(saved);
  localStorage.setItem(LOCAL_LEADS_KEY, JSON.stringify(existing.slice(0, 50)));
  return saved;
}

export async function fetchLeads() {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, LEADS_COLLECTION), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  return JSON.parse(localStorage.getItem(LOCAL_LEADS_KEY) || '[]');
}

export async function updateLeadRecord(leadId, updates, actorUid = '') {
  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, LEADS_COLLECTION, leadId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
    await addDoc(collection(db, 'auditLogs'), {
      action: 'LEAD_UPDATED',
      leadId,
      updates: Object.keys(updates),
      actorUid,
      createdAt: serverTimestamp(),
    }).catch(() => {});
    return;
  }

  const existing = JSON.parse(localStorage.getItem(LOCAL_LEADS_KEY) || '[]');
  const next = existing.map((item) => (item.id === leadId ? { ...item, ...updates } : item));
  localStorage.setItem(LOCAL_LEADS_KEY, JSON.stringify(next));
}

export async function fetchSiteVisits() {
  if (isFirebaseConfigured && db) {
    const q = query(collection(db, VISITS_COLLECTION), orderBy('visitDate', 'asc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  return JSON.parse(localStorage.getItem(LOCAL_VISITS_KEY) || '[]');
}

export async function scheduleSiteVisit(visitPayload) {
  const record = {
    leadId: visitPayload.leadId || '',
    customerName: visitPayload.customerName || '',
    phone: visitPayload.phone || '',
    projectRef: visitPayload.projectRef || '',
    corridorId: visitPayload.corridorId || '',
    visitDate: visitPayload.visitDate || '',
    assignedAdvisor: visitPayload.assignedAdvisor || '',
    status: visitPayload.status || 'scheduled',
    notes: visitPayload.notes || '',
    createdAtIso: new Date().toISOString(),
  };

  if (isFirebaseConfigured && db) {
    const ref = await addDoc(collection(db, VISITS_COLLECTION), {
      ...record,
      createdAt: serverTimestamp(),
    });
    return { id: ref.id, ...record };
  }

  const existing = JSON.parse(localStorage.getItem(LOCAL_VISITS_KEY) || '[]');
  const saved = { id: `VISIT-${Date.now()}`, ...record };
  existing.unshift(saved);
  localStorage.setItem(LOCAL_VISITS_KEY, JSON.stringify(existing.slice(0, 50)));
  return saved;
}

export function exportLeadsToCsv(leads) {
  const headers = [
    'Lead ID',
    'Type',
    'Full Name',
    'Phone',
    'Email',
    'Corridor',
    'Project Ref',
    'Budget',
    'Status',
    'Assigned Advisor',
    'Follow-up Date',
    'Brochure Authorized',
    'Brochure Revoked',
    'Created At',
  ];

  const escapeCsv = (val) => {
    const str = String(val ?? '').replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = leads.map((l) => [
    l.id,
    l.type,
    l.fullName,
    l.phone,
    l.email || '',
    l.preferredCorridor || '',
    l.projectRef || '',
    l.budget || '',
    l.status || 'new',
    l.assignedAdvisorName || '',
    l.followUpDate || '',
    l.brochureAuthorized ? 'Yes' : 'No',
    l.brochureRevoked ? 'Yes' : 'No',
    l.createdAtIso || '',
  ]);

  const csv = [headers.map(escapeCsv).join(','), ...rows.map((r) => r.map(escapeCsv).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `dream-home-finder-leads-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
