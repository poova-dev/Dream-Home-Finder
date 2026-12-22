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
import { db, isFirebaseConfigured } from '../firebase/client.js';

const COLLECTION = 'blogs';
const LOCAL_KEY = 'dhf_blogs_preview';

export const DEFAULT_BLOG_POSTS = [
  {
    id: 'chennai-madurai-corridors',
    categoryEn: 'Corridor Analysis',
    categoryTa: 'வழித்தட ஆய்வு',
    readTimeEn: '4 min read',
    readTimeTa: '4 நிமிட வாசிப்பு',
    image:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&fm=webp&q=80',
    titleEn: 'Why Trichy–Chennai & Trichy–Madurai Corridors Lead Residential Plot Demand',
    titleTa: 'திருச்சி–சென்னை மற்றும் திருச்சி–மதுரை வழித்தடங்களில் மனை தேவை அதிகரிப்பதற்கான காரணங்கள்',
    excerptEn:
      'Comparing NH-38 connectivity, Samayapuram and Panjappur growth catalysts, and how on-road vs near-highway plots perform over a 5–7 year horizon.',
    excerptTa:
      'NH-38 இணைப்பு, சமயபுரம் மற்றும் பஞ்சப்பூர் வளர்ச்சி மையங்கள் மற்றும் நெடுஞ்சாலை ஒட்டிய மனைகளின் நீண்டகால மதிப்பு.',
    href: '/corridor.html?corridor=trichy-chennai',
    status: 'published',
    createdAtIso: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 'dtcp-rera-checklist',
    categoryEn: 'Buyer Checklist',
    categoryTa: 'வாங்குபவர் சரிபார்ப்பு',
    readTimeEn: '5 min read',
    readTimeTa: '5 நிமிட வாசிப்பு',
    image:
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&fm=webp&q=80',
    titleEn: 'Essential Document Verification Before Booking a Plot in Tiruchirappalli',
    titleTa: 'திருச்சியில் மனை முன்பதிவு செய்வதற்கு முன் சரிபார்க்க வேண்டிய முக்கிய ஆவணங்கள்',
    excerptEn:
      'From DTCP/RERA approval numbers and parent-deed EC checks to road-width standards and patta transfer readiness.',
    excerptTa:
      'DTCP/RERA அங்கீகார எண்கள், வில்லங்கச் சான்றிதழ், சாலை அகலம் மற்றும் பட்டா மாற்றம் குறித்த முழுமையான வழிகாட்டி.',
    href: '/explore.html',
    status: 'published',
    createdAtIso: '2026-12-02T00:00:00.000Z',
  },
  {
    id: 'namakkal-karur-farmlands',
    categoryEn: 'Land & Investment',
    categoryTa: 'நிலம் & முதலீடு',
    readTimeEn: '4 min read',
    readTimeTa: '4 நிமிட வாசிப்பு',
    image:
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&fm=webp&q=80',
    titleEn: 'Exploring Namakkal, Karur & Thanjavur Belts for Villa Plots & Farm Lands',
    titleTa: 'நாமக்கல், கரூர் மற்றும் தஞ்சாவூர் வழித்தடங்களில் வில்லா மனைகள் & பண்ணை நில வாய்ப்புகள்',
    excerptEn:
      'How western and delta corridors balance serene green surroundings, water-table availability, and accessible entry pricing.',
    excerptTa:
      'மேற்கு மற்றும் டெல்டா வழித்தடங்களில் பசுமையான சூழல், நீர்வளம் மற்றும் முதலீட்டு நன்மைகள்.',
    href: '/corridor.html?corridor=trichy-namakkal',
    status: 'published',
    createdAtIso: '2026-12-03T00:00:00.000Z',
  },
];

function readLocal() {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(DEFAULT_BLOG_POSTS));
      return [...DEFAULT_BLOG_POSTS];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...DEFAULT_BLOG_POSTS];
  } catch {
    return [...DEFAULT_BLOG_POSTS];
  }
}

function writeLocal(items) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(items.slice(0, 100)));
}

export async function fetchBlogs({ includeDrafts = false } = {}) {
  if (isFirebaseConfigured && db) {
    try {
      const col = collection(db, COLLECTION);
      const q = includeDrafts
        ? query(col, orderBy('createdAt', 'desc'))
        : query(col, where('status', '==', 'published'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      return list.length || includeDrafts ? list : DEFAULT_BLOG_POSTS;
    } catch {
      return includeDrafts ? readLocal() : DEFAULT_BLOG_POSTS;
    }
  }

  const all = readLocal();
  return includeDrafts ? all : all.filter((b) => b.status === 'published');
}

export async function saveBlog(payload, existingId = null) {
  const record = {
    titleEn: (payload.titleEn || '').trim().slice(0, 180),
    titleTa: (payload.titleTa || '').trim().slice(0, 220),
    categoryEn: (payload.categoryEn || 'Advisory Guide').trim().slice(0, 60),
    categoryTa: (payload.categoryTa || 'ஆலோசனை வழிகாட்டி').trim().slice(0, 80),
    readTimeEn: (payload.readTimeEn || '4 min read').trim().slice(0, 30),
    readTimeTa: (payload.readTimeTa || '4 நிமிட வாசிப்பு').trim().slice(0, 40),
    excerptEn: (payload.excerptEn || '').trim().slice(0, 500),
    excerptTa: (payload.excerptTa || '').trim().slice(0, 600),
    image: (payload.image || '').trim().slice(0, 500),
    href: (payload.href || '/blog.html').trim().slice(0, 250),
    status: payload.status === 'published' ? 'published' : 'draft',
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
    const next = items.map((item) => (item.id === existingId ? { ...item, ...record } : item));
    writeLocal(next);
    return { id: existingId, ...record };
  }
  const saved = {
    id: `BLOG-${Date.now()}`,
    createdAtIso: new Date().toISOString(),
    ...record,
  };
  items.unshift(saved);
  writeLocal(items);
  return saved;
}

export async function removeBlog(id) {
  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, COLLECTION, id));
    return;
  }
  writeLocal(readLocal().filter((b) => b.id !== id));
}
