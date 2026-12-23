import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase/client.js';
import { CORRIDORS } from '../data/corridors.js';

const STORAGE_KEY = 'dhf_form_config_v2';
const SETTINGS_DOC = ['settings', 'contactForm'];

const DEFAULT_BUDGET_OPTIONS = [
  '₹5L – ₹10L',
  '₹10L – ₹25L',
  '₹25L – ₹50L',
  'More than ₹50L',
];

export const DEFAULT_FORM_CONFIG = {
  fields: {
    showEmail: true,
    showDistrict: true,
    showCorridor: true,
    showBudget: true,
    showProjectRef: true,
    showMessage: true,
  },
  districts: [
    {
      id: 'trichy',
      nameEn: 'Trichy (Tiruchirappalli)',
      nameTa: 'திருச்சி (திருச்சிராப்பள்ளி)',
      enabled: true,
      minBudgetLabel: '₹5 Lakhs onwards',
      budgetOptions: [...DEFAULT_BUDGET_OPTIONS],
      corridors: CORRIDORS.map((c) => c.name.en),
    },
    {
      id: 'chennai',
      nameEn: 'Chennai',
      nameTa: 'சென்னை',
      enabled: true,
      minBudgetLabel: '₹5 Lakhs onwards',
      budgetOptions: [...DEFAULT_BUDGET_OPTIONS],
      corridors: [],
    },
    {
      id: 'vellore',
      nameEn: 'Vellore',
      nameTa: 'வேலூர்',
      enabled: true,
      minBudgetLabel: '₹5 Lakhs onwards',
      budgetOptions: [...DEFAULT_BUDGET_OPTIONS],
      corridors: [],
    },
    {
      id: 'salem',
      nameEn: 'Salem',
      nameTa: 'சேலம்',
      enabled: true,
      minBudgetLabel: '₹5 Lakhs onwards',
      budgetOptions: [...DEFAULT_BUDGET_OPTIONS],
      corridors: [],
    },
    {
      id: 'namakkal',
      nameEn: 'Namakkal',
      nameTa: 'நாமக்கல்',
      enabled: true,
      minBudgetLabel: '₹5 Lakhs onwards',
      budgetOptions: [...DEFAULT_BUDGET_OPTIONS],
      corridors: [],
    },
    {
      id: 'dindigul',
      nameEn: 'Dindigul',
      nameTa: 'திண்டுக்கல்',
      enabled: true,
      minBudgetLabel: '₹5 Lakhs onwards',
      budgetOptions: [...DEFAULT_BUDGET_OPTIONS],
      corridors: [],
    },
    {
      id: 'madurai',
      nameEn: 'Madurai',
      nameTa: 'மதுரை',
      enabled: true,
      minBudgetLabel: '₹5 Lakhs onwards',
      budgetOptions: [...DEFAULT_BUDGET_OPTIONS],
      corridors: [],
    },
    {
      id: 'coimbatore',
      nameEn: 'Coimbatore',
      nameTa: 'கோயம்புத்தூர்',
      enabled: true,
      minBudgetLabel: '₹5 Lakhs onwards',
      budgetOptions: [...DEFAULT_BUDGET_OPTIONS],
      corridors: [],
    },
  ],
};

function cloneDefaults() {
  return JSON.parse(JSON.stringify(DEFAULT_FORM_CONFIG));
}

function normalizeConfig(raw) {
  const base = cloneDefaults();
  if (!raw || typeof raw !== 'object') return base;
  return {
    fields: {
      ...base.fields,
      ...(raw.fields && typeof raw.fields === 'object' ? raw.fields : {}),
    },
    districts: Array.isArray(raw.districts) && raw.districts.length ? raw.districts : base.districts,
  };
}

export function getFormConfigSync() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneDefaults();
    return normalizeConfig(JSON.parse(raw));
  } catch {
    return cloneDefaults();
  }
}

export async function fetchFormConfig() {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDoc(doc(db, SETTINGS_DOC[0], SETTINGS_DOC[1]));
      if (snap.exists()) {
        const cfg = normalizeConfig(snap.data());
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
        return cfg;
      }
    } catch {
      // Fallback to local config
    }
  }
  return getFormConfigSync();
}

export async function saveFormConfig(nextConfig) {
  const cfg = normalizeConfig(nextConfig);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));

  if (isFirebaseConfigured && db) {
    await setDoc(
      doc(db, SETTINGS_DOC[0], SETTINGS_DOC[1]),
      {
        ...cfg,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  }
  return cfg;
}

export function resetFormConfig() {
  const defaults = cloneDefaults();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
  return defaults;
}
