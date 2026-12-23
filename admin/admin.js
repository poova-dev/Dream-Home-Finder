import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { collection, doc, getDoc, getDocs } from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import {
  app,
  auth,
  db,
  storage,
  isFirebaseConfigured,
  getFirebaseConfigStatus,
} from '../src/js/firebase/client.js';
import { CORRIDORS } from '../src/js/data/corridors.js';
import {
  fetchProjects,
  saveProject,
  removeProject,
  fetchProjectConfidential,
  saveProjectConfidential,
} from '../src/js/services/propertyService.js';
import {
  LEAD_STATUSES,
  fetchLeads,
  updateLeadRecord,
  fetchSiteVisits,
  scheduleSiteVisit,
  exportLeadsToCsv,
} from '../src/js/services/enquiryService.js';
import {
  fetchTestimonials,
  saveTestimonial,
  removeTestimonial,
  uploadTestimonialFile,
} from '../src/js/services/testimonialService.js';
import {
  fetchBlogs,
  saveBlog,
  removeBlog,
} from '../src/js/services/blogService.js';
import {
  fetchFormConfig,
  saveFormConfig,
  resetFormConfig,
} from '../src/js/services/formConfigService.js';

// No public site header/footer inside the Zoho CRM–style admin workspace

const envBanner = document.getElementById('admin-env-banner');
const loginSection = document.getElementById('admin-login-section');
const workspace = document.getElementById('admin-workspace');
const authBar = document.getElementById('admin-auth-bar');

let currentRole = isFirebaseConfigured ? null : 'demo-admin';
let currentUid = '';
let cachedLeads = [];
let cachedProjects = [];
let cachedBlogs = [];
let leadFilter = 'all';

const TAB_META = {
  overview: { title: 'Overview', subtitle: 'Live summary of leads, projects, stories & content' },
  leads: { title: 'Leads & Pipeline', subtitle: 'Manage buyer enquiries, brochure requests & follow-ups' },
  visits: { title: 'Site Visits', subtitle: 'Schedule and track customer site visit appointments' },
  partnerships: { title: 'Land Partnerships', subtitle: 'Review incoming landowner & developer collaboration leads' },
  projects: { title: 'Projects CRUD', subtitle: 'Add, edit, publish, or archive property listings' },
  resale: { title: 'House & Resale', subtitle: 'Manage independent home and resale property listings' },
  farmlands: { title: 'Farm Lands', subtitle: 'Manage agricultural and managed farm-land listings' },
  blogs: { title: 'Blogs & Guides', subtitle: 'Create, edit, and publish bilingual advisory guides' },
  testimonials: { title: 'Customer Stories', subtitle: 'Real Dreams. Real Families. Real Happiness. — Consent-verified video gallery' },
  media: { title: 'Media Upload', subtitle: 'Upload EXIF-stripped project images securely' },
  formconfig: { title: 'Contact Form', subtitle: 'Toggle form fields & configure districts, minimum budgets, and corridors' },
  staff: { title: 'Staff Roles', subtitle: 'Manage authorized Admin and Property Advisor access' },
};

function switchTab(target) {
  const meta = TAB_META[target] || TAB_META.overview;
  const titleEl = document.getElementById('crm-active-title');
  const subEl = document.getElementById('crm-active-subtitle');
  if (titleEl) titleEl.textContent = meta.title;
  if (subEl) subEl.textContent = meta.subtitle;

  document.querySelectorAll('[data-admin-tab]').forEach((b) => {
    const active = b.getAttribute('data-admin-tab') === target;
    b.className = active
      ? 'crm-nav-btn w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left font-medium transition-colors cursor-pointer bg-white/10 text-gold border-l-2 border-gold'
      : 'crm-nav-btn w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left font-medium transition-colors cursor-pointer text-ivory/80 hover:bg-white/5 hover:text-ivory border-l-2 border-transparent';
  });

  Object.keys(TAB_META).forEach((t) => {
    document.getElementById(`tab-${t}`)?.classList.toggle('hidden', t !== target);
  });

  // Close mobile sidebar drawer on navigation
  document.getElementById('crm-sidebar')?.classList.add('-translate-x-full');
  document.getElementById('sidebar-backdrop')?.classList.add('hidden');
}

function populateCorridorSelect() {
  const sel = document.getElementById('crud-corridor');
  if (!sel) return;
  sel.innerHTML = CORRIDORS.map((c) => `<option value="${c.id}">${c.name.en}</option>`).join('');
}

async function checkUserRole(user) {
  if (!db || !user) return null;
  const tokenRes = await user.getIdTokenResult();
  if (tokenRes.claims?.role) return tokenRes.claims.role;
  const userSnap = await getDoc(doc(db, 'users', user.uid));
  return userSnap.exists() ? userSnap.data().role : null;
}

function renderOverview() {
  const host = document.getElementById('admin-overview-grid');
  if (!host) return;
  const counts = {
    total: cachedProjects.length,
    published: cachedProjects.filter((p) => p.status === 'published').length,
    leads: cachedLeads.length,
    partnerships: cachedLeads.filter((l) => l.type === 'landowner').length,
    blogs: cachedBlogs.length,
    stories: cachedStories.length,
  };

  const cards = [
    { label: 'Total Projects', val: counts.total },
    { label: 'Published', val: counts.published },
    { label: 'Total Leads', val: counts.leads },
    { label: 'Land Partnerships', val: counts.partnerships },
    { label: 'Blog Posts', val: counts.blogs },
    { label: 'Customer Stories', val: counts.stories },
  ];

  host.innerHTML = cards
    .map(
      (c) => `
    <div class="bg-white rounded-xl p-4 border border-navy/10">
      <span class="block text-[11px] text-navy/60 font-semibold uppercase">${c.label}</span>
      <strong class="font-display text-2xl text-navy">${c.val}</strong>
    </div>`
    )
    .join('');
}

async function loadLeads() {
  cachedLeads = await fetchLeads();
  renderOverview();
  renderLeadsList();
  renderPartnershipsList();
}

function renderPartnershipsList() {
  const host = document.getElementById('partnerships-list-host');
  if (!host) return;
  const list = cachedLeads.filter((l) => l.type === 'landowner');
  if (!list.length) {
    host.innerHTML = `<div class="p-6 bg-white rounded-xl border border-navy/10 text-xs text-navy/70">No landowner partnership enquiries yet. Submissions from partnership.html and the homepage appear here.</div>`;
    return;
  }
  host.innerHTML = list
    .map(
      (lead) => `
    <div class="bg-white rounded-xl p-4 border border-navy/10 shadow-xs space-y-1.5 text-xs">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <strong class="text-navy text-sm">${lead.fullName}</strong>
        <span class="px-2 py-0.5 rounded bg-gold/20 text-navy font-semibold uppercase">${lead.status || 'new'}</span>
      </div>
      <p class="text-navy/80">${lead.phone} ${lead.email ? `• ${lead.email}` : ''}</p>
      <p class="text-navy/65">${lead.landLocation || lead.preferredCorridor || ''} ${lead.landExtent ? `• ${lead.landExtent}` : ''} ${lead.landType ? `• ${lead.landType}` : ''}</p>
      ${lead.message ? `<p class="italic text-navy/75">“${lead.message}”</p>` : ''}
    </div>`
    )
    .join('');
}

function renderLeadsList() {
  const host = document.getElementById('leads-table-host');
  const list =
    leadFilter === 'all' ? cachedLeads : cachedLeads.filter((l) => l.type === leadFilter);

  if (!list.length) {
    host.innerHTML = `<div class="p-6 bg-white rounded-xl border border-navy/10 text-xs text-navy/70">No enquiries match this filter.</div>`;
    return;
  }

  host.innerHTML = list
    .map(
      (lead) => `
    <div class="bg-white rounded-xl p-4 border border-navy/10 space-y-3 text-xs">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div class="space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-bold text-navy text-sm">${lead.fullName}</span>
            <span class="px-2 py-0.5 rounded bg-navy/10 text-navy uppercase font-semibold">${lead.type}</span>
            ${lead.projectRef ? `<span class="px-2 py-0.5 rounded bg-gold/20 text-navy font-mono">${lead.projectRef}</span>` : ''}
            ${lead.brochureRevoked ? `<span class="px-2 py-0.5 rounded bg-red-100 text-red-800 font-semibold">Revoked</span>` : ''}
          </div>
          <p class="text-navy/80">${lead.phone} ${lead.email ? `• ${lead.email}` : ''}</p>
          <p class="text-navy/65">${lead.preferredCorridor || ''} ${lead.budget ? `• ${lead.budget}` : ''} ${lead.visitDate ? `• Visit: ${lead.visitDate}` : ''}</p>
          ${lead.message ? `<p class="text-navy/75 italic">"${lead.message}"</p>` : ''}
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <select aria-label="Status for ${lead.fullName}" data-lead-status="${lead.id}" class="px-2.5 py-1.5 rounded-lg border border-navy/20 bg-ivory">
            ${LEAD_STATUSES.map(
              (s) => `<option value="${s}" ${lead.status === s ? 'selected' : ''}>${s}</option>`
            ).join('')}
          </select>
          <button type="button" data-toggle-brochure="${lead.id}"
            class="px-3 py-1.5 rounded-lg font-semibold cursor-pointer ${
              lead.brochureAuthorized && !lead.brochureRevoked
                ? 'bg-forest text-ivory'
                : 'border border-gold-dark text-navy hover:bg-gold/15'
            }">
            ${lead.brochureAuthorized && !lead.brochureRevoked ? 'Revoke Brochure' : 'Approve Brochure'}
          </button>
        </div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-navy/10">
        <input type="text" placeholder="Assigned Advisor" value="${lead.assignedAdvisorName || ''}" data-lead-advisor="${lead.id}" class="px-2.5 py-1.5 rounded border border-navy/15 bg-ivory/40" />
        <input type="date" aria-label="Follow-up Date" value="${lead.followUpDate || ''}" data-lead-followup="${lead.id}" class="px-2.5 py-1.5 rounded border border-navy/15 bg-ivory/40" />
        <input type="text" placeholder="Internal Notes..." value="${lead.internalNotes || ''}" data-lead-notes="${lead.id}" class="px-2.5 py-1.5 rounded border border-navy/15 bg-ivory/40" />
      </div>
    </div>
  `
    )
    .join('');

  host.querySelectorAll('[data-lead-status]').forEach((sel) => {
    sel.addEventListener('change', async () => {
      await updateLeadRecord(sel.getAttribute('data-lead-status'), { status: sel.value }, currentUid);
    });
  });

  host.querySelectorAll('[data-toggle-brochure]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-toggle-brochure');
      const lead = cachedLeads.find((l) => l.id === id);
      const isApproved = lead?.brochureAuthorized && !lead?.brochureRevoked;
      if (isApproved) {
        await updateLeadRecord(id, { brochureAuthorized: false, brochureRevoked: true }, currentUid);
      } else {
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
        await updateLeadRecord(
          id,
          {
            brochureAuthorized: true,
            brochureRevoked: false,
            brochureTokenExpiresAt: expiresAt,
          },
          currentUid
        );
      }
      loadLeads();
    });
  });

  host.querySelectorAll('[data-lead-advisor]').forEach((inp) => {
    inp.addEventListener('change', () =>
      updateLeadRecord(inp.getAttribute('data-lead-advisor'), { assignedAdvisorName: inp.value }, currentUid)
    );
  });
  host.querySelectorAll('[data-lead-followup]').forEach((inp) => {
    inp.addEventListener('change', () =>
      updateLeadRecord(inp.getAttribute('data-lead-followup'), { followUpDate: inp.value }, currentUid)
    );
  });
  host.querySelectorAll('[data-lead-notes]').forEach((inp) => {
    inp.addEventListener('change', () =>
      updateLeadRecord(inp.getAttribute('data-lead-notes'), { internalNotes: inp.value }, currentUid)
    );
  });
}

async function loadVisits() {
  const host = document.getElementById('visits-list-host');
  const visits = await fetchSiteVisits();
  if (!visits.length) {
    host.innerHTML = `<div class="p-6 bg-white rounded-xl border border-navy/10 text-xs text-navy/70">No site visits scheduled yet.</div>`;
    return;
  }
  host.innerHTML = visits
    .map(
      (v) => `
    <div class="bg-white rounded-xl p-4 border border-navy/10 flex items-center justify-between text-xs">
      <div>
        <strong class="text-navy text-sm">${v.customerName}</strong> (${v.phone})
        <p class="text-navy/70">${v.projectRef || 'General Corridor'} • Date: <strong>${v.visitDate}</strong> • Advisor: ${v.assignedAdvisor || 'Unassigned'}</p>
      </div>
      <span class="px-2.5 py-1 rounded bg-ivory border border-navy/15 font-semibold">${v.status}</span>
    </div>`
    )
    .join('');
}

function renderGalleryPreview() {
  const input = document.getElementById('crud-images');
  const host = document.getElementById('crud-gallery-preview');
  if (!input || !host) return;
  const urls = input.value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  host.innerHTML = urls
    .map(
      (url, idx) => `
    <div class="relative rounded overflow-hidden border border-navy/15 bg-ivory">
      <img src="${url}" alt="Gallery ${idx + 1}" class="w-full h-16 object-cover" />
      <div class="flex justify-between p-1 bg-white text-[10px]">
        <button type="button" data-gal-up="${idx}" class="cursor-pointer">←</button>
        <button type="button" data-gal-del="${idx}" class="text-red-700 cursor-pointer">✕</button>
      </div>
    </div>`
    )
    .join('');

  host.querySelectorAll('[data-gal-up]').forEach((b) => {
    b.addEventListener('click', () => {
      const idx = Number(b.getAttribute('data-gal-up'));
      if (idx <= 0) return;
      [urls[idx - 1], urls[idx]] = [urls[idx], urls[idx - 1]];
      input.value = urls.join(', ');
      renderGalleryPreview();
    });
  });

  host.querySelectorAll('[data-gal-del]').forEach((b) => {
    b.addEventListener('click', () => {
      const idx = Number(b.getAttribute('data-gal-del'));
      urls.splice(idx, 1);
      input.value = urls.join(', ');
      renderGalleryPreview();
    });
  });
}

async function loadProjectsAdmin() {
  const host = document.getElementById('admin-projects-list');
  cachedProjects = await fetchProjects({ includeDrafts: true });
  renderOverview();

  host.innerHTML = cachedProjects
    .slice(0, 25)
    .map(
      (p) => `
    <div class="bg-white rounded-xl p-4 border border-navy/10 flex items-center justify-between gap-4 text-xs">
      <div>
        <div class="flex items-center gap-2">
          <span class="font-mono font-bold text-navy">${p.refId}</span>
          <span class="px-2 py-0.5 rounded ${
            p.status === 'published' ? 'bg-forest text-ivory' : 'bg-amber-100 text-amber-950'
          }">${p.status}</span>
        </div>
        <p class="font-semibold text-navy mt-1">${p.title.en}</p>
        <p class="text-navy/65">${p.verifiedPrice.en}</p>
      </div>
      <div class="flex gap-2">
        <button type="button" data-edit-ref="${p.refId}" class="px-3 py-1.5 rounded-lg border border-navy/20 hover:bg-ivory cursor-pointer">Edit</button>
        <a href="/property.html?ref=${p.refId}&preview=demo" target="_blank" class="px-3 py-1.5 rounded-lg border border-navy/20 hover:bg-ivory">View</a>
        ${
          isFirebaseConfigured && currentRole === 'admin'
            ? `<button type="button" data-delete-ref="${p.refId}" class="px-3 py-1.5 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 cursor-pointer">Delete</button>`
            : ''
        }
      </div>
    </div>
  `
    )
    .join('');

  host.querySelectorAll('[data-edit-ref]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const p = cachedProjects.find((item) => item.refId === btn.getAttribute('data-edit-ref'));
      if (!p) return;
      const form = document.getElementById('project-crud-form');
      form.refId.value = p.refId;
      form.status.value = p.status;
      form.corridorId.value = p.corridorId;
      form.propertyType.value = p.propertyType;
      form.highwayProximity.value = p.highwayProximity || 'on-road';
      form.titleEn.value = p.title?.en || '';
      form.titleTa.value = p.title?.ta || '';
      form.locationEn.value = p.generalLocation?.en || '';
      form.priceEn.value = p.verifiedPrice?.en || '';
      form.plotSizesEn.value = p.plotSizes?.en || '';
      form.approvalEn.value = p.approvalInfo?.en || '';
      form.images.value = (p.images || []).join(', ');
      renderGalleryPreview();
      const conf = await fetchProjectConfidential(p.refId).catch(() => null);
      form.brochurePath.value = conf?.brochureStoragePath || '';
      form.scrollIntoView({ behavior: 'smooth' });
    });
  });

  host.querySelectorAll('[data-delete-ref]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const refId = btn.getAttribute('data-delete-ref');
      if (confirm(`Delete project ${refId}?`)) {
        await removeProject(refId, currentUid);
        loadProjectsAdmin();
      }
    });
  });
}

async function loadStaffDirectory() {
  const host = document.getElementById('staff-list-host');
  if (!isFirebaseConfigured || !db || currentRole !== 'admin') {
    host.innerHTML = `<div class="p-4 bg-white rounded-xl border border-navy/10 text-xs text-navy/70">Staff directory is available when connected to Firebase as Administrator.</div>`;
    return;
  }
  const snap = await getDocs(collection(db, 'users'));
  host.innerHTML = snap.docs
    .map((d) => {
      const u = d.data();
      return `
      <div class="bg-white rounded-xl p-4 border border-navy/10 flex items-center justify-between text-xs">
        <div>
          <strong class="text-navy">${u.displayName || u.email || d.id}</strong>
          <p class="font-mono text-[11px] text-navy/60">${d.id}</p>
        </div>
        <span class="px-2.5 py-1 rounded bg-navy text-gold font-semibold uppercase">${u.role || 'none'}</span>
      </div>`;
    })
    .join('');
}

function setupTabs() {
  document.querySelectorAll('[data-admin-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.getAttribute('data-admin-tab')));
  });

  document.querySelectorAll('[data-jump-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.getAttribute('data-jump-tab')));
  });

  document.getElementById('quick-add-project-btn')?.addEventListener('click', () => {
    document.getElementById('project-crud-form')?.reset();
    switchTab('projects');
  });

  document.getElementById('quick-add-blog-btn')?.addEventListener('click', () => {
    document.getElementById('blog-crud-form')?.reset();
    const idEl = document.getElementById('blog-id');
    if (idEl) idEl.value = '';
    switchTab('blogs');
  });

  document.getElementById('add-resale-btn')?.addEventListener('click', () => {
    document.getElementById('project-crud-form')?.reset();
    const typeSel = document.getElementById('crud-type');
    if (typeSel) typeSel.value = 'resale-home';
    switchTab('projects');
  });

  document.getElementById('add-farmland-btn')?.addEventListener('click', () => {
    document.getElementById('project-crud-form')?.reset();
    const typeSel = document.getElementById('crud-type');
    if (typeSel) typeSel.value = 'farm-land';
    switchTab('projects');
  });

  document.getElementById('sidebar-open-btn')?.addEventListener('click', () => {
    document.getElementById('crm-sidebar')?.classList.remove('-translate-x-full');
    document.getElementById('sidebar-backdrop')?.classList.remove('hidden');
  });

  const closeSidebar = () => {
    document.getElementById('crm-sidebar')?.classList.add('-translate-x-full');
    document.getElementById('sidebar-backdrop')?.classList.add('hidden');
  };
  document.getElementById('sidebar-close-btn')?.addEventListener('click', closeSidebar);
  document.getElementById('sidebar-backdrop')?.addEventListener('click', closeSidebar);

  document.querySelectorAll('[data-lead-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      leadFilter = btn.getAttribute('data-lead-filter');
      document.querySelectorAll('[data-lead-filter]').forEach((b) => {
        const active = b.getAttribute('data-lead-filter') === leadFilter;
        b.className = active
          ? 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-navy text-ivory cursor-pointer'
          : 'px-3 py-1.5 rounded-lg text-xs font-semibold bg-white text-navy border border-navy/20 cursor-pointer';
      });
      renderLeadsList();
    });
  });
}

document.getElementById('crud-images')?.addEventListener('input', renderGalleryPreview);
document.getElementById('crud-reset-btn')?.addEventListener('click', () => {
  document.getElementById('project-crud-form')?.reset();
  renderGalleryPreview();
});

document.getElementById('project-crud-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const feedback = document.getElementById('crud-feedback');
  feedback.classList.remove('hidden');

  try {
    const refId = fd.get('refId').toString().trim().toUpperCase();
    const imagesRaw = fd.get('images')?.toString() || '';
    const images = imagesRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    await saveProject(
      {
        refId,
        corridorId: fd.get('corridorId').toString(),
        corridorSlug: fd.get('corridorId').toString(),
        propertyType: fd.get('propertyType').toString(),
        highwayProximity: fd.get('highwayProximity').toString(),
        status: fd.get('status').toString(),
        isDemo: false,
        title: {
          en: fd.get('titleEn').toString(),
          ta: fd.get('titleTa')?.toString() || fd.get('titleEn').toString(),
        },
        generalLocation: {
          en: fd.get('locationEn')?.toString() || 'Pending verification',
          ta: fd.get('locationEn')?.toString() || 'சரிபார்ப்பு நிலுவையில்',
        },
        verifiedPrice: {
          en: fd.get('priceEn')?.toString() || 'Pending client verification',
          ta: fd.get('priceEn')?.toString() || 'சரிபார்ப்பு நிலுவையில்',
        },
        plotSizes: {
          en: fd.get('plotSizesEn')?.toString() || 'Pending verification',
          ta: fd.get('plotSizesEn')?.toString() || 'சரிபார்ப்பு நிலுவையில்',
        },
        approvalInfo: {
          en: fd.get('approvalEn')?.toString() || 'Pending verification',
          ta: fd.get('approvalEn')?.toString() || 'சரிபார்ப்பு நிலுவையில்',
        },
        amenities: { en: [], ta: [] },
        images,
      },
      currentUid
    );

    const brochurePath = fd.get('brochurePath')?.toString().trim();
    if (brochurePath) {
      await saveProjectConfidential(refId, { brochureStoragePath: brochurePath });
    }

    feedback.textContent = `Saved project ${refId}`;
    feedback.className = 'p-2.5 rounded-lg bg-emerald-50 text-emerald-900';
    loadProjectsAdmin();
  } catch (err) {
    feedback.textContent = err.message;
    feedback.className = 'p-2.5 rounded-lg bg-red-50 text-red-800';
  }
});

document.getElementById('visit-schedule-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  await scheduleSiteVisit({
    customerName: fd.get('customerName').toString(),
    phone: fd.get('phone').toString(),
    projectRef: fd.get('projectRef')?.toString() || '',
    visitDate: fd.get('visitDate').toString(),
    assignedAdvisor: fd.get('assignedAdvisor')?.toString() || '',
  });
  e.target.reset();
  loadVisits();
});

document.getElementById('staff-role-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const out = document.getElementById('staff-feedback');
  out.classList.remove('hidden');
  if (!isFirebaseConfigured || !app || currentRole !== 'admin') {
    out.textContent = 'Admin Firebase authentication required.';
    out.className = 'p-2.5 rounded-lg bg-red-50 text-red-800';
    return;
  }
  const fd = new FormData(e.target);
  try {
    const fns = getFunctions(app);
    const setRole = httpsCallable(fns, 'setUserRole');
    await setRole({
      targetUid: fd.get('targetUid').toString().trim(),
      email: fd.get('email')?.toString().trim() || '',
      displayName: fd.get('displayName')?.toString().trim() || '',
      role: fd.get('role').toString(),
    });
    out.textContent = 'Staff role updated.';
    out.className = 'p-2.5 rounded-lg bg-emerald-50 text-emerald-900';
    e.target.reset();
    loadStaffDirectory();
  } catch (err) {
    out.textContent = err.message;
    out.className = 'p-2.5 rounded-lg bg-red-50 text-red-800';
  }
});

document.getElementById('media-upload-btn')?.addEventListener('click', async () => {
  const input = document.getElementById('media-file-input');
  const out = document.getElementById('media-upload-result');
  const progWrap = document.getElementById('media-progress-wrap');
  const progBar = document.getElementById('media-progress-bar');
  const file = input.files?.[0];
  if (!file) {
    out.textContent = 'Select an image file first.';
    return;
  }
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) {
    out.textContent = 'Only JPEG, PNG, or WebP images under 10 MB are allowed.';
    return;
  }
  if (!isFirebaseConfigured || !app) {
    out.textContent = 'Firebase must be configured and authenticated to upload media securely.';
    return;
  }

  try {
    out.textContent = 'Requesting signed upload authorization...';
    const fns = getFunctions(app);
    const getSig = httpsCallable(fns, 'getCloudinaryUploadSignature');
    const { data: sig } = await getSig();

    progWrap.classList.remove('hidden');
    progBar.style.width = '10%';

    const form = new FormData();
    form.append('file', file);
    form.append('api_key', sig.apiKey);
    form.append('timestamp', String(sig.timestamp));
    form.append('signature', sig.signature);
    form.append('folder', sig.folder);
    form.append('allowed_formats', sig.allowedFormats);
    form.append('image_metadata', 'false');

    const xhr = new XMLHttpRequest();
    xhr.open('POST', `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`);
    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) {
        progBar.style.width = `${Math.round((ev.loaded / ev.total) * 100)}%`;
      }
    };
    xhr.onload = () => {
      const data = JSON.parse(xhr.responseText || '{}');
      out.innerHTML = data.secure_url
        ? `Uploaded (EXIF stripped): <code class="bg-ivory px-2 py-1 rounded select-all">${data.secure_url}</code>`
        : `Upload failed: ${data.error?.message || 'Unknown error'}`;
    };
    xhr.onerror = () => {
      out.textContent = 'Cloudinary upload network error.';
    };
    xhr.send(form);
  } catch {
    if (storage) {
      progWrap.classList.remove('hidden');
      const storageRef = ref(storage, `projects/${Date.now()}-${file.name}`);
      const task = uploadBytesResumable(storageRef, file);
      task.on(
        'state_changed',
        (snap) => {
          progBar.style.width = `${Math.round((snap.bytesTransferred / snap.totalBytes) * 100)}%`;
        },
        (err) => {
          out.textContent = `Firebase Storage upload error: ${err.message}`;
        },
        async () => {
          const url = await getDownloadURL(task.snapshot.ref);
          out.innerHTML = `Uploaded URL: <code class="bg-ivory px-2 py-1 rounded select-all">${url}</code>`;
        }
      );
    } else {
      out.textContent = 'Media upload failed: neither signed Cloudinary nor Firebase Storage is configured.';
    }
  }
});

function renderFilteredCategoryLists() {
  const renderBucket = (hostId, targetType, emptyMsg) => {
    const host = document.getElementById(hostId);
    if (!host) return;
    const matches = cachedProjects.filter((p) => p.propertyType === targetType);
    if (!matches.length) {
      host.innerHTML = `<div class="p-6 bg-white rounded-xl border border-navy/10 text-xs text-navy/70">${emptyMsg}</div>`;
      return;
    }
    host.innerHTML = matches
      .map(
        (p) => `
      <div class="bg-white rounded-xl p-4 border border-navy/10 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div>
          <div class="flex items-center gap-2">
            <span class="font-mono font-bold text-navy">${p.refId}</span>
            <span class="px-2 py-0.5 rounded bg-ivory border border-navy/15 uppercase text-[10px] font-semibold">${p.status}</span>
          </div>
          <p class="font-semibold text-navy mt-0.5">${p.title?.en || p.refId}</p>
          <p class="text-navy/65">${p.generalLocation?.en || ''}</p>
        </div>
        <button type="button" data-open-project-edit="${p.refId}" class="px-3 py-1.5 rounded-lg border border-navy/20 hover:bg-ivory font-semibold cursor-pointer">Edit in CRUD</button>
      </div>`
      )
      .join('');
    host.querySelectorAll('[data-open-project-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const refId = btn.getAttribute('data-open-project-edit');
        const p = cachedProjects.find((x) => x.refId === refId);
        if (!p) return;
        document.getElementById('crud-refid').value = p.refId;
        document.getElementById('crud-status').value = p.status || 'draft';
        document.getElementById('crud-corridor').value = p.corridorId || '';
        document.getElementById('crud-type').value = p.propertyType || targetType;
        document.getElementById('crud-title-en').value = p.title?.en || '';
        document.getElementById('crud-title-ta').value = p.title?.ta || '';
        document.getElementById('crud-loc-en').value = p.generalLocation?.en || '';
        document.getElementById('crud-images').value = (p.images || []).join(', ');
        renderGalleryPreview();
        switchTab('projects');
      });
    });
  };
  renderBucket('admin-resale-list', 'resale-home', 'No House & Resale listings yet. Click "+ Add House / Resale" above to create one.');
  renderBucket('admin-farmlands-list', 'farm-land', 'No Farm Land listings yet. Click "+ Add Farm Land" above to create one.');
}

async function loadBlogsAdmin() {
  const host = document.getElementById('admin-blogs-list');
  if (!host) return;
  cachedBlogs = await fetchBlogs({ includeDrafts: true });
  renderOverview();

  if (!cachedBlogs.length) {
    host.innerHTML = `<div class="p-6 bg-white rounded-xl border border-navy/10 text-xs text-navy/70">No blog posts yet. Use the form on the left to create your first advisory guide.</div>`;
    return;
  }

  host.innerHTML = cachedBlogs
    .map(
      (b) => `
    <div class="bg-white rounded-xl p-4 border border-navy/10 shadow-xs space-y-2 text-xs">
      <div class="flex flex-wrap items-start justify-between gap-2">
        <div class="space-y-0.5 max-w-xl">
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-2 py-0.5 rounded bg-gold/20 text-navy font-semibold text-[10px]">${b.categoryEn || 'Guide'}</span>
            <span class="px-2 py-0.5 rounded font-semibold uppercase text-[10px] ${
              b.status === 'published' ? 'bg-forest text-ivory' : 'bg-amber-100 text-amber-900'
            }">${b.status}</span>
            <span class="text-navy/55 text-[10px]">${b.readTimeEn || ''}</span>
          </div>
          <p class="font-bold text-navy text-sm">${b.titleEn || ''}</p>
          <p class="text-navy/75">${b.excerptEn || ''}</p>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <button type="button" data-blog-edit="${b.id}" class="px-2.5 py-1 rounded border border-navy/20 hover:bg-ivory cursor-pointer">Edit</button>
          <button type="button" data-blog-del="${b.id}" class="px-2.5 py-1 rounded border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer">Delete</button>
        </div>
      </div>
    </div>`
    )
    .join('');

  host.querySelectorAll('[data-blog-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const post = cachedBlogs.find((x) => x.id === btn.getAttribute('data-blog-edit'));
      if (!post) return;
      document.getElementById('blog-id').value = post.id;
      document.getElementById('blog-title-en').value = post.titleEn || '';
      document.getElementById('blog-title-ta').value = post.titleTa || '';
      document.getElementById('blog-cat-en').value = post.categoryEn || '';
      document.getElementById('blog-read-en').value = post.readTimeEn || '';
      document.getElementById('blog-image').value = post.image || '';
      document.getElementById('blog-href').value = post.href || '';
      document.getElementById('blog-excerpt-en').value = post.excerptEn || '';
      document.getElementById('blog-excerpt-ta').value = post.excerptTa || '';
      document.getElementById('blog-status').value = post.status || 'published';
    });
  });

  host.querySelectorAll('[data-blog-del]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!confirm('Delete this blog post?')) return;
      await removeBlog(btn.getAttribute('data-blog-del'));
      loadBlogsAdmin();
    });
  });
}

document.getElementById('blog-reset-btn')?.addEventListener('click', () => {
  document.getElementById('blog-crud-form')?.reset();
  const idEl = document.getElementById('blog-id');
  if (idEl) idEl.value = '';
});

document.getElementById('blog-crud-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const feedback = document.getElementById('blog-feedback');
  feedback.classList.remove('hidden');
  const existingId = document.getElementById('blog-id').value.trim() || null;

  try {
    const saved = await saveBlog(
      {
        titleEn: document.getElementById('blog-title-en').value,
        titleTa: document.getElementById('blog-title-ta').value,
        categoryEn: document.getElementById('blog-cat-en').value,
        readTimeEn: document.getElementById('blog-read-en').value,
        image: document.getElementById('blog-image').value,
        href: document.getElementById('blog-href').value,
        excerptEn: document.getElementById('blog-excerpt-en').value,
        excerptTa: document.getElementById('blog-excerpt-ta').value,
        status: document.getElementById('blog-status').value,
      },
      existingId
    );
    feedback.textContent = `Saved blog post (${saved.status}).`;
    feedback.className = 'p-2.5 rounded-lg bg-emerald-50 text-emerald-900';
    e.target.reset();
    document.getElementById('blog-id').value = '';
    loadBlogsAdmin();
  } catch (err) {
    feedback.textContent = err.message;
    feedback.className = 'p-2.5 rounded-lg bg-red-50 text-red-800';
  }
});

let cachedFormConfig = null;

function renderFormConfigAdmin() {
  if (!cachedFormConfig) return;
  const f = cachedFormConfig.fields || {};
  document.getElementById('fc-show-email').checked = f.showEmail !== false;
  document.getElementById('fc-show-district').checked = f.showDistrict !== false;
  document.getElementById('fc-show-corridor').checked = f.showCorridor !== false;
  document.getElementById('fc-show-budget').checked = f.showBudget !== false;
  document.getElementById('fc-show-ref').checked = f.showProjectRef !== false;
  document.getElementById('fc-show-msg').checked = f.showMessage !== false;

  const host = document.getElementById('fc-districts-list');
  if (!host) return;
  const districts = cachedFormConfig.districts || [];
  if (!districts.length) {
    host.innerHTML = `<div class="p-6 bg-white rounded-xl border border-navy/10 text-xs text-navy/70">No districts configured. Add one using the form on the left.</div>`;
    return;
  }

  host.innerHTML = districts
    .map(
      (d) => `
    <div class="bg-white rounded-xl p-4 border border-navy/10 shadow-xs space-y-1.5 text-xs">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap items-center gap-2">
          <strong class="text-navy text-sm">${d.nameEn}</strong>
          ${d.nameTa ? `<span class="text-navy/60">${d.nameTa}</span>` : ''}
          <span class="px-2 py-0.5 rounded font-semibold uppercase text-[10px] ${
            d.enabled !== false ? 'bg-forest text-ivory' : 'bg-slate-200 text-slate-700'
          }">${d.enabled !== false ? 'Active' : 'Hidden'}</span>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" data-fc-edit="${d.id}" class="px-2.5 py-1 rounded border border-navy/20 hover:bg-ivory cursor-pointer">Edit</button>
          <button type="button" data-fc-del="${d.id}" class="px-2.5 py-1 rounded border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer">Delete</button>
        </div>
      </div>
      <p class="text-navy/80"><strong>Min Budget:</strong> ${d.minBudgetLabel || 'Not set'}</p>
      <p class="text-navy/65"><strong>Corridors/Filters (${(d.corridors || []).length}):</strong> ${
        (d.corridors || []).length ? d.corridors.join(' • ') : 'None configured yet (dropdown hidden for this district)'
      }</p>
      <p class="text-navy/60"><strong>Budgets:</strong> ${(d.budgetOptions || []).join(' | ') || 'Default'}</p>
    </div>`
    )
    .join('');

  host.querySelectorAll('[data-fc-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const d = cachedFormConfig.districts.find((x) => x.id === btn.getAttribute('data-fc-edit'));
      if (!d) return;
      document.getElementById('fc-dist-id').value = d.id;
      document.getElementById('fc-dist-name-en').value = d.nameEn || '';
      document.getElementById('fc-dist-name-ta').value = d.nameTa || '';
      document.getElementById('fc-dist-minbudget').value = d.minBudgetLabel || '';
      document.getElementById('fc-dist-budgets').value = (d.budgetOptions || []).join(', ');
      document.getElementById('fc-dist-corridors').value = (d.corridors || []).join(', ');
      document.getElementById('fc-dist-enabled').checked = d.enabled !== false;
    });
  });

  host.querySelectorAll('[data-fc-del]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-fc-del');
      if (!confirm('Remove this district from the contact form?')) return;
      cachedFormConfig.districts = cachedFormConfig.districts.filter((x) => x.id !== id);
      cachedFormConfig = await saveFormConfig(cachedFormConfig);
      renderFormConfigAdmin();
    });
  });
}

async function loadFormConfigAdmin() {
  cachedFormConfig = await fetchFormConfig();
  renderFormConfigAdmin();
}

document.getElementById('fc-save-fields-btn')?.addEventListener('click', async () => {
  if (!cachedFormConfig) cachedFormConfig = await fetchFormConfig();
  cachedFormConfig.fields = {
    showEmail: document.getElementById('fc-show-email').checked,
    showDistrict: document.getElementById('fc-show-district').checked,
    showCorridor: document.getElementById('fc-show-corridor').checked,
    showBudget: document.getElementById('fc-show-budget').checked,
    showProjectRef: document.getElementById('fc-show-ref').checked,
    showMessage: document.getElementById('fc-show-msg').checked,
  };
  await saveFormConfig(cachedFormConfig);
  const fb = document.getElementById('fc-fields-feedback');
  if (fb) {
    fb.textContent = '✓ Saved! Changes are live on all contact forms.';
    fb.classList.remove('hidden');
    setTimeout(() => fb.classList.add('hidden'), 3500);
  }
});

document.getElementById('fc-reset-defaults-btn')?.addEventListener('click', async () => {
  if (!confirm('Reset Contact Form fields and districts to default values?')) return;
  cachedFormConfig = resetFormConfig();
  await saveFormConfig(cachedFormConfig);
  renderFormConfigAdmin();
});

document.getElementById('fc-dist-reset-btn')?.addEventListener('click', () => {
  document.getElementById('fc-district-form')?.reset();
  const idEl = document.getElementById('fc-dist-id');
  if (idEl) idEl.value = '';
});

document.getElementById('fc-district-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!cachedFormConfig) cachedFormConfig = await fetchFormConfig();
  const fb = document.getElementById('fc-dist-feedback');
  fb.classList.remove('hidden');

  const nameEn = document.getElementById('fc-dist-name-en').value.trim();
  const existingId = document.getElementById('fc-dist-id').value.trim();
  const id = existingId || nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `dist-${Date.now()}`;
  const budgetOptions = document
    .getElementById('fc-dist-budgets')
    .value.split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const corridors = document
    .getElementById('fc-dist-corridors')
    .value.split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const entry = {
    id,
    nameEn,
    nameTa: document.getElementById('fc-dist-name-ta').value.trim(),
    enabled: document.getElementById('fc-dist-enabled').checked,
    minBudgetLabel: document.getElementById('fc-dist-minbudget').value.trim(),
    budgetOptions,
    corridors,
  };

  const idx = cachedFormConfig.districts.findIndex((d) => d.id === existingId);
  if (idx >= 0) {
    cachedFormConfig.districts[idx] = entry;
  } else {
    cachedFormConfig.districts.push(entry);
  }

  try {
    cachedFormConfig = await saveFormConfig(cachedFormConfig);
    fb.textContent = `Saved ${entry.nameEn}. Contact forms updated.`;
    fb.className = 'p-2.5 rounded-lg bg-emerald-50 text-emerald-900';
    e.target.reset();
    document.getElementById('fc-dist-id').value = '';
    renderFormConfigAdmin();
  } catch (err) {
    fb.textContent = err.message;
    fb.className = 'p-2.5 rounded-lg bg-red-50 text-red-800';
  }
});

let cachedStories = [];

async function loadStoriesAdmin() {
  const host = document.getElementById('admin-stories-list');
  if (!host) return;
  cachedStories = await fetchTestimonials({ includeDrafts: true });

  if (!cachedStories.length) {
    host.innerHTML = `<div class="p-6 bg-white rounded-xl border border-navy/10 text-xs text-navy/70">No customer stories uploaded yet. Use the form on the left to add a consent-verified video testimonial.</div>`;
    return;
  }

  host.innerHTML = cachedStories
    .map(
      (s) => `
    <div class="bg-white rounded-xl p-4 border border-navy/10 space-y-2 text-xs">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="space-y-0.5">
          <div class="flex flex-wrap items-center gap-2">
            <strong class="text-navy text-sm">${s.customerName || 'Unnamed Customer'}</strong>
            ${s.projectName ? `<span class="text-navy/60">• ${s.projectName}</span>` : ''}
            <span class="px-2 py-0.5 rounded font-semibold uppercase text-[10px] ${
              s.status === 'published'
                ? 'bg-forest text-ivory'
                : 'bg-amber-100 text-amber-900'
            }">${s.status}</span>
          </div>
          <p class="text-[11px] text-navy/60">
            Consent:
            ${s.consentVideo ? '✓ Video' : '✕ Video'} •
            ${s.consentName ? '✓ Name' : '✕ Name'} •
            ${s.consentProject ? '✓ Project' : '✕ Project'} •
            ${s.consentPhoto ? '✓ Photo' : '✕ Photo'}
          </p>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" data-story-edit="${s.id}" class="px-2.5 py-1 rounded border border-navy/20 hover:bg-ivory cursor-pointer">Edit</button>
          <button type="button" data-story-del="${s.id}" class="px-2.5 py-1 rounded border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer">Delete</button>
        </div>
      </div>
      <p class="text-navy/80 italic">“${s.quoteEn || s.quoteTa || ''}”</p>
      ${s.videoUrl ? `<p class="text-[11px] font-mono text-forest truncate">${s.videoUrl}</p>` : ''}
    </div>`
    )
    .join('');

  host.querySelectorAll('[data-story-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const story = cachedStories.find((x) => x.id === btn.getAttribute('data-story-edit'));
      if (!story) return;
      document.getElementById('story-id').value = story.id;
      document.getElementById('story-name').value = story.customerName || '';
      document.getElementById('story-project').value = story.projectName || '';
      document.getElementById('story-video-url').value = story.videoUrl || '';
      document.getElementById('story-photo-url').value = story.photoUrl || '';
      document.getElementById('story-quote-en').value = story.quoteEn || '';
      document.getElementById('story-quote-ta').value = story.quoteTa || '';
      document.getElementById('story-consent-video').checked = Boolean(story.consentVideo);
      document.getElementById('story-consent-name').checked = Boolean(story.consentName);
      document.getElementById('story-consent-project').checked = Boolean(story.consentProject);
      document.getElementById('story-consent-photo').checked = Boolean(story.consentPhoto);
      document.getElementById('story-status').value = story.status || 'draft';
    });
  });

  host.querySelectorAll('[data-story-del]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-story-del');
      if (!confirm('Delete this customer story?')) return;
      await removeTestimonial(id);
      loadStoriesAdmin();
    });
  });
}

document.getElementById('story-reset-btn')?.addEventListener('click', () => {
  document.getElementById('testimonial-crud-form')?.reset();
  const idEl = document.getElementById('story-id');
  if (idEl) idEl.value = '';
});

document.getElementById('refresh-stories-btn')?.addEventListener('click', loadStoriesAdmin);

document.getElementById('story-upload-video-btn')?.addEventListener('click', async () => {
  const file = document.getElementById('story-video-file')?.files?.[0];
  const feedback = document.getElementById('story-feedback');
  const progWrap = document.getElementById('story-video-progress');
  const progBar = document.getElementById('story-video-progress-bar');
  if (!file) {
    feedback.textContent = 'Select a video file (MP4/WebM/OGG) first.';
    feedback.className = 'p-2.5 rounded-lg bg-amber-50 text-amber-900';
    return;
  }
  try {
    progWrap.classList.remove('hidden');
    const url = await uploadTestimonialFile(file, 'video', (pct) => {
      progBar.style.width = `${pct}%`;
    });
    document.getElementById('story-video-url').value = url;
    feedback.textContent = 'Video uploaded successfully.';
    feedback.className = 'p-2.5 rounded-lg bg-emerald-50 text-emerald-900';
  } catch (err) {
    feedback.textContent = err.message;
    feedback.className = 'p-2.5 rounded-lg bg-red-50 text-red-800';
  }
});

document.getElementById('story-upload-photo-btn')?.addEventListener('click', async () => {
  const file = document.getElementById('story-photo-file')?.files?.[0];
  const feedback = document.getElementById('story-feedback');
  if (!file) {
    feedback.textContent = 'Select a photo file (JPEG/PNG/WebP) first.';
    feedback.className = 'p-2.5 rounded-lg bg-amber-50 text-amber-900';
    return;
  }
  try {
    const url = await uploadTestimonialFile(file, 'photo');
    document.getElementById('story-photo-url').value = url;
    feedback.textContent = 'Photo uploaded successfully.';
    feedback.className = 'p-2.5 rounded-lg bg-emerald-50 text-emerald-900';
  } catch (err) {
    feedback.textContent = err.message;
    feedback.className = 'p-2.5 rounded-lg bg-red-50 text-red-800';
  }
});

document.getElementById('testimonial-crud-form')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const feedback = document.getElementById('story-feedback');
  feedback.classList.remove('hidden');
  const existingId = document.getElementById('story-id').value.trim() || null;
  const consentVideo = document.getElementById('story-consent-video').checked;
  const requestedStatus = document.getElementById('story-status').value;

  if (requestedStatus === 'published' && !consentVideo) {
    feedback.textContent = 'Cannot publish without checking video testimonial consent. Saving as Draft instead.';
    feedback.className = 'p-2.5 rounded-lg bg-amber-50 text-amber-900';
  }

  try {
    const saved = await saveTestimonial(
      {
        customerName: document.getElementById('story-name').value,
        projectName: document.getElementById('story-project').value,
        videoUrl: document.getElementById('story-video-url').value,
        photoUrl: document.getElementById('story-photo-url').value,
        quoteEn: document.getElementById('story-quote-en').value,
        quoteTa: document.getElementById('story-quote-ta').value,
        consentVideo,
        consentName: document.getElementById('story-consent-name').checked,
        consentProject: document.getElementById('story-consent-project').checked,
        consentPhoto: document.getElementById('story-consent-photo').checked,
        status: requestedStatus,
      },
      existingId
    );
    if (!(requestedStatus === 'published' && !consentVideo)) {
      feedback.textContent = `Saved story (${saved.status}).`;
      feedback.className = 'p-2.5 rounded-lg bg-emerald-50 text-emerald-900';
    }
    e.target.reset();
    document.getElementById('story-id').value = '';
    loadStoriesAdmin();
  } catch (err) {
    feedback.textContent = err.message;
    feedback.className = 'p-2.5 rounded-lg bg-red-50 text-red-800';
  }
});

document.getElementById('refresh-leads-btn')?.addEventListener('click', loadLeads);
document.getElementById('export-leads-csv-btn')?.addEventListener('click', () => {
  exportLeadsToCsv(cachedLeads);
});

function initAuth() {
  populateCorridorSelect();
  setupTabs();
  const status = getFirebaseConfigStatus();

  if (!status.configured || !auth) {
    envBanner.classList.remove('hidden');
    envBanner.textContent = `${status.message} Running in Local Demo Admin Preview (local preview enquiries only; live project saves & staff management disabled).`;
    loginSection.classList.add('hidden');
    workspace.classList.remove('hidden');
    loadLeads();
    loadVisits();
    loadProjectsAdmin().then(renderFilteredCategoryLists);
    loadBlogsAdmin();
    loadStoriesAdmin();
    loadFormConfigAdmin();
    return;
  }

  document.getElementById('admin-login-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errBox = document.getElementById('admin-login-error');
    errBox.classList.add('hidden');
    const fd = new FormData(e.target);
    try {
      await signInWithEmailAndPassword(auth, fd.get('email').toString(), fd.get('password').toString());
    } catch (err) {
      errBox.textContent = err.message;
      errBox.classList.remove('hidden');
    }
  });

  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      loginSection.classList.remove('hidden');
      workspace.classList.add('hidden');
      authBar.innerHTML = '';
      return;
    }

    const role = await checkUserRole(user);
    if (role !== 'admin' && role !== 'advisor') {
      await signOut(auth);
      alert('Access denied: Admin or Advisor role required.');
      return;
    }

    currentRole = role;
    currentUid = user.uid;
    document.getElementById('tab-btn-staff')?.classList.toggle('hidden', role !== 'admin');

    loginSection.classList.add('hidden');
    workspace.classList.remove('hidden');
    authBar.innerHTML = `
      <span class="text-xs font-semibold text-navy/75">${user.email} (${role})</span>
      <button id="admin-signout-btn" type="button" class="px-3.5 py-1.5 rounded-lg bg-navy text-ivory text-xs font-semibold cursor-pointer">Sign Out</button>
    `;
    document.getElementById('admin-signout-btn').addEventListener('click', () => signOut(auth));

    loadLeads();
    loadVisits();
    loadProjectsAdmin().then(renderFilteredCategoryLists);
    loadBlogsAdmin();
    loadStoriesAdmin();
    loadFormConfigAdmin();
    loadStaffDirectory();
  });
}

initAuth();
