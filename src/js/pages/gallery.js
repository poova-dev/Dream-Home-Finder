import { initLayout } from '../components/layout.js';
import { getLang, subscribeLanguage, applyTranslations } from '../i18n.js';
import {
  fetchTestimonials,
  getEmbedVideoUrl,
  isDirectVideoUrl,
} from '../services/testimonialService.js';
import { inViewReveal } from '../utils/motionPrimitives.js';

initLayout('gallery');

const FALLBACK_SLOTS = [
  {
    en: { label: 'Customer Video Story', caption: 'Genuine customer video testimonial & project story (published with consent).' },
    ta: { label: 'வாடிக்கையாளர் வீடியோ கதை', caption: 'அனுமதியுடன் வெளியிடப்படும் உண்மையான வாடிக்கையாளர் வீடியோ அனுபவம்.' },
  },
  {
    en: { label: 'Family Site Visit Story', caption: 'First-time plot buyers sharing their experience from enquiry to registration.' },
    ta: { label: 'குடும்ப தளப் பார்வை அனுபவம்', caption: 'விசாரணை முதல் பத்திரப் பதிவு வரை குடும்பங்களின் உண்மையான அனுபவம்.' },
  },
  {
    en: { label: 'Investor Journey Video', caption: 'Verified feedback from long-term investors across our Tamil Nadu branches.' },
    ta: { label: 'முதலீட்டாளர் அனுபவ வீடியோ', caption: 'தமிழ்நாடு கிளைகளில் நீண்டகால முதலீட்டாளர்களின் சரிபார்க்கப்பட்ட கருத்து.' },
  },
];

function updateCtaCopy(lang) {
  const map = {
    'gallery-cta-eyebrow': lang === 'ta' ? 'உங்கள் அனுபவத்தைப் பகிரவும்' : 'Share Your Story',
    'gallery-cta-title': lang === 'ta' ? 'எங்கள் மகிழ்ச்சியான குடும்பங்களில் இணையுங்கள்' : 'Become Part of Our Happy Families',
    'gallery-cta-desc':
      lang === 'ta'
        ? 'நேரடி தளப் பார்வையை முன்பதிவு செய்யுங்கள் அல்லது உங்கள் சரிபார்க்கப்பட்ட புகைப்படம் / வீடியோ அனுபவத்தைப் பகிரவும்.'
        : 'Book a guided site visit or share your verified photo or video experience with our advisory team.',
    'gallery-cta-primary': lang === 'ta' ? 'கருத்தைப் பகிரவும்' : 'Share Verified Feedback',
    'gallery-cta-secondary': lang === 'ta' ? 'திட்டங்களைப் பார்க்க' : 'Explore Projects',
  };
  Object.entries(map).forEach(([id, text]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  });
}

function openLightbox(src, title, caption) {
  const lb = document.getElementById('gallery-lightbox');
  if (!lb) return;
  document.getElementById('lb-img').src = src;
  document.getElementById('lb-img').alt = title;
  document.getElementById('lb-title').textContent = title;
  document.getElementById('lb-caption').textContent = caption;
  lb.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  document.getElementById('gallery-lightbox')?.classList.add('hidden');
  document.body.style.overflow = '';
}

function bindLightboxEvents() {
  const lb = document.getElementById('gallery-lightbox');
  document.getElementById('lb-close')?.addEventListener('click', closeLightbox);
  lb?.addEventListener('click', (e) => {
    if (e.target === lb) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !lb?.classList.contains('hidden')) closeLightbox();
  });
}

async function renderGallery() {
  const grid = document.getElementById('gallery-grid');
  if (!grid) return;
  const lang = getLang();
  updateCtaCopy(lang);
  applyTranslations();

  let stories = [];
  try {
    stories = await fetchTestimonials({ includeDrafts: false });
  } catch {
    stories = [];
  }

  if (!stories.length) {
    grid.innerHTML = FALLBACK_SLOTS.map(
      (slot) => `
      <article class="gallery-card bg-white rounded-2xl overflow-hidden border border-navy/10 shadow-xs flex flex-col">
        <div class="aspect-video bg-navy-dark/95 flex flex-col items-center justify-center text-center p-6 gap-2">
          <div class="w-12 h-12 rounded-full bg-gold/20 border border-gold/50 text-gold flex items-center justify-center" aria-hidden="true">
            <svg class="w-5 h-5 ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
          </div>
          <span class="text-xs font-semibold text-ivory/90">${slot[lang].label}</span>
          <span class="text-[10px] uppercase tracking-widest text-gold/80">${lang === 'ta' ? 'விரைவில் பதிவேற்றப்படும்' : 'Consent-Verified Slot'}</span>
        </div>
        <div class="p-4 flex-1 flex flex-col justify-between space-y-2">
          <p class="text-xs text-navy/75 leading-relaxed">${slot[lang].caption}</p>
          <p class="text-[11px] font-semibold text-forest">${lang === 'ta' ? 'வாடிக்கையாளர் பெயர் & திட்டம் அனுமதியுடன் சேர்க்கப்படும்' : 'Customer & project name added with consent'}</p>
        </div>
      </article>`
    ).join('');
    inViewReveal(grid.querySelectorAll('.gallery-card'), { staggerDelay: 0.04, y: 14 });
    return;
  }

  grid.innerHTML = stories
    .map((s, idx) => {
      const embedUrl = getEmbedVideoUrl(s.videoUrl);
      const directVideo = isDirectVideoUrl(s.videoUrl);
      const showPhoto = s.consentPhoto && s.photoUrl;
      const showName = s.consentName && s.customerName;
      const showProject = s.consentProject && s.projectName;
      const quote = lang === 'ta' && s.quoteTa ? s.quoteTa : s.quoteEn || s.quoteTa || '';
      const displayName = showName ? s.customerName : lang === 'ta' ? 'சரிபார்க்கப்பட்ட வாடிக்கையாளர்' : 'Verified Customer';

      let mediaHtml = `
        <div class="aspect-video bg-navy-dark flex items-center justify-center text-gold/80 text-xs p-4 text-center">
          ${lang === 'ta' ? 'வாடிக்கையாளர் கதை' : 'Customer Story'}
        </div>`;

      if (embedUrl) {
        mediaHtml = `
          <div class="aspect-video bg-navy-dark">
            <iframe src="${embedUrl}" title="${displayName}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen class="w-full h-full border-0"></iframe>
          </div>`;
      } else if (directVideo) {
        mediaHtml = `
          <div class="aspect-video bg-navy-dark">
            <video src="${s.videoUrl}" controls preload="metadata" class="w-full h-full object-cover"></video>
          </div>`;
      } else if (showPhoto) {
        mediaHtml = `
          <button type="button" data-photo-idx="${idx}" class="group relative aspect-video w-full bg-navy-dark overflow-hidden cursor-pointer block">
            <img src="${s.photoUrl}" alt="${displayName}" loading="lazy" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            <span class="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 text-navy flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm" aria-hidden="true">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>
              </svg>
            </span>
          </button>`;
      }

      return `
      <article class="gallery-card bg-white rounded-2xl overflow-hidden border border-navy/10 shadow-xs flex flex-col">
        ${mediaHtml}
        <div class="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
          ${quote ? `<p class="text-xs sm:text-sm text-navy/85 leading-relaxed">“${quote}”</p>` : ''}
          <div class="flex items-center gap-3 pt-2 border-t border-navy/10">
            ${
              showPhoto && (embedUrl || directVideo)
                ? `<button type="button" data-photo-idx="${idx}" class="shrink-0 cursor-pointer">
                     <img src="${s.photoUrl}" alt="${displayName}" class="w-10 h-10 rounded-full object-cover border border-gold/40" />
                   </button>`
                : ''
            }
            <div class="min-w-0">
              <p class="text-xs font-bold text-navy truncate">${displayName}</p>
              ${showProject ? `<p class="text-[11px] font-medium text-forest truncate">${s.projectName}</p>` : ''}
            </div>
          </div>
        </div>
      </article>`;
    })
    .join('');

  grid.querySelectorAll('[data-photo-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const s = stories[Number(btn.getAttribute('data-photo-idx'))];
      if (!s?.photoUrl) return;
      const title = s.consentName && s.customerName ? s.customerName : 'Verified Customer';
      const caption = (lang === 'ta' && s.quoteTa ? s.quoteTa : s.quoteEn) || '';
      openLightbox(s.photoUrl, title, caption);
    });
  });

  inViewReveal(grid.querySelectorAll('.gallery-card'), { staggerDelay: 0.04, y: 14 });
}

subscribeLanguage(renderGallery);
bindLightboxEvents();
renderGallery();
