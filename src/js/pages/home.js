import { initLayout } from '../components/layout.js';
import { CORRIDORS } from '../data/corridors.js';
import { fetchProjects, setDemoPreviewMode } from '../services/propertyService.js';
import { fetchTestimonials, getEmbedVideoUrl, isDirectVideoUrl } from '../services/testimonialService.js';
import { fetchBlogs } from '../services/blogService.js';
import { DRAFT_PROPERTIES } from '../data/properties.js';
import { renderPropertyCard, bindPropertyCardActions } from '../components/propertyCard.js';
import { renderEnquiryForm, openEnquiryModal } from '../components/enquiryModal.js';
import { getLang, subscribeLanguage, t, applyTranslations } from '../i18n.js';
import { textEffect, inViewTextEffect, inViewReveal, attachSpotlight, animateNumber, prefersReducedMotion } from '../utils/motionPrimitives.js';
import { animate, inView, stagger } from 'motion';

initLayout('home');

let allProjects = [];
let activeTab = 'buyer';
let selectedDistrictId = 'trichy-namakkal';

function initCarousel() {
  const slides = document.querySelectorAll('#hero-carousel .hero-slide');
  const dotsHost = document.getElementById('hero-dots');
  if (!slides.length || !dotsHost) return;

  let current = 0;
  dotsHost.innerHTML = Array.from(slides)
    .map(
      (_, i) =>
        `<button type="button" aria-label="Slide ${i + 1}" class="h-1.5 rounded-full transition-all cursor-pointer ${
          i === 0 ? 'bg-gold w-10' : 'bg-ivory/40 w-6'
        }"></button>`
    )
    .join('');

  const dots = dotsHost.querySelectorAll('button');
  const goTo = (idx) => {
    slides[current].classList.replace('opacity-100', 'opacity-0');
    dots[current].className = 'h-1.5 rounded-full transition-all cursor-pointer bg-ivory/40 w-6';
    current = idx;
    slides[current].classList.replace('opacity-0', 'opacity-100');
    dots[current].className = 'h-1.5 rounded-full transition-all cursor-pointer bg-gold w-10';
  };

  dots.forEach((d, idx) => d.addEventListener('click', () => goTo(idx)));
  setInterval(() => goTo((current + 1) % slides.length), 6000);
}

function populateSearchCorridors() {
  const select = document.getElementById('search-corridor');
  if (!select) return;
  const lang = getLang();
  select.innerHTML = `
    <option value="">${t('common.allCorridors')}</option>
    ${CORRIDORS.map((c) => `<option value="${c.slug}">${c.name[lang]}</option>`).join('')}
  `;
}

// Clean, professional interactive Corridor Pill Selector + Highlighted Properties
function renderCorridorHub() {
  const host = document.getElementById('corridor-hub-container');
  if (!host) return;
  const lang = getLang();

  const activeCorridor = CORRIDORS.find((c) => c.id === selectedDistrictId) || CORRIDORS[0];

  host.innerHTML = `
    <div class="bg-white rounded-2xl border border-navy/10 shadow-sm p-4 sm:p-6 space-y-6">
      <!-- Clean 4x2 Equal Grid (Mobile stacked label + code, Desktop inline) -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5" role="tablist" aria-label="Highway Corridors">
        ${CORRIDORS.map((c) => {
          const isSelected = c.id === activeCorridor.id;
          return `
            <button
              type="button"
              role="tab"
              aria-selected="${isSelected}"
              data-map-district="${c.id}"
              class="px-3 py-2.5 rounded-xl font-sans text-xs font-semibold transition-all cursor-pointer border text-left flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2 ${
                isSelected
                  ? 'bg-navy text-gold border-navy shadow-xs'
                  : 'bg-ivory/60 text-navy border-navy/15 hover:border-gold hover:bg-ivory'
              }">
              <span class="truncate w-full sm:w-auto">${c.shortName[lang]}</span>
              <span class="opacity-70 text-[10px] font-mono shrink-0">${c.highwayCode}</span>
            </button>
          `;
        }).join('')}
      </div>

      <!-- Selected Corridor Summary Bar (No Nested Heavy Box — Crisp Left Gold Accent) -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-l-4 border-gold pl-4 sm:pl-5 py-1">
        <div class="space-y-1 max-w-2xl">
          <div class="flex items-center gap-2 font-sans">
            <span class="text-[11px] font-semibold text-forest uppercase tracking-wider">${activeCorridor.highwayCode}</span>
          </div>
          <h3 class="font-display text-lg sm:text-2xl font-bold text-navy">${activeCorridor.name[lang]}</h3>
          <p class="text-xs sm:text-sm text-navy/75 font-sans">${activeCorridor.description[lang]}</p>
        </div>
        <div class="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 w-full md:w-auto shrink-0">
          <a href="/corridor.html?corridor=${activeCorridor.slug}&proximity=on-road" class="text-center px-3 sm:px-4 py-2.5 sm:py-2 rounded-lg bg-navy text-ivory text-xs font-semibold hover:bg-navy-light transition-colors whitespace-nowrap">${t('common.onRoad')}</a>
          <a href="/corridor.html?corridor=${activeCorridor.slug}&proximity=near-highway" class="text-center px-3 sm:px-4 py-2.5 sm:py-2 rounded-lg border border-navy/20 bg-white text-navy text-xs font-semibold hover:border-gold transition-colors whitespace-nowrap">${t('common.nearHighway')}</a>
          <a href="/corridor.html?corridor=${activeCorridor.slug}" class="col-span-2 sm:col-span-1 text-center px-4 py-2.5 sm:py-2 rounded-lg bg-gold text-navy text-xs font-semibold hover:bg-gold-light transition-colors whitespace-nowrap">${t('common.viewDetails')} →</a>
        </div>
      </div>

      <!-- Highlighted Properties in Selected Corridor -->
      <div class="pt-4 border-t border-navy/10 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h4 class="font-display text-xl sm:text-2xl font-bold text-navy">
            ${lang === 'ta' ? `${activeCorridor.shortName[lang]} — சிறப்பம்ச சொத்துக்கள்` : `Highlighted Properties in ${activeCorridor.shortName[lang]}`}
          </h4>
          <a href="/corridor.html?corridor=${activeCorridor.slug}" class="text-xs font-semibold text-forest hover:underline">
            ${t('nav.explore')} →
          </a>
        </div>
        <div id="district-highlighted-properties" class="grid grid-cols-1 md:grid-cols-3 gap-5"></div>
      </div>
    </div>
  `;

  renderDistrictHighlightedProperties(activeCorridor.id);

  host.querySelectorAll('[data-map-district]').forEach((el) => {
    el.addEventListener('click', () => {
      selectedDistrictId = el.getAttribute('data-map-district');
      renderCorridorHub();
    });
  });
}

function renderDistrictHighlightedProperties(corridorId) {
  const grid = document.getElementById('district-highlighted-properties');
  if (!grid) return;

  const sourcePool = allProjects.length ? allProjects : DRAFT_PROPERTIES;
  const matches = sourcePool.filter((p) => p.corridorId === corridorId).slice(0, 3);

  if (!matches.length) {
    grid.innerHTML = `<p class="col-span-full text-sm text-navy/70">${t('common.noResults')}</p>`;
    return;
  }

  grid.innerHTML = matches.map((p) => renderPropertyCard(p)).join('');
  bindPropertyCardActions(grid, openEnquiryModal);
}

const HOME_BLOG_POSTS = [
  {
    category: { en: 'Corridor Analysis', ta: 'வழித்தட ஆய்வு' },
    readTime: { en: '4 min read', ta: '4 நிமிட வாசிப்பு' },
    image:
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&fm=webp&q=80',
    title: {
      en: 'Why Trichy–Chennai & Trichy–Madurai Corridors Lead Residential Plot Demand',
      ta: 'திருச்சி–சென்னை மற்றும் திருச்சி–மதுரை வழித்தடங்களில் மனை தேவை அதிகரிப்பதற்கான காரணங்கள்',
    },
    excerpt: {
      en: 'Comparing NH-38 connectivity, Samayapuram and Panjappur growth catalysts, and how on-road vs near-highway plots perform over a 5–7 year horizon.',
      ta: 'NH-38 இணைப்பு, சமயபுரம் மற்றும் பஞ்சப்பூர் வளர்ச்சி மையங்கள் மற்றும் நெடுஞ்சாலை ஒட்டிய மனைகளின் நீண்டகால மதிப்பு.',
    },
    href: '/corridor.html?corridor=trichy-chennai',
  },
  {
    category: { en: 'Buyer Checklist', ta: 'வாங்குபவர் சரிபார்ப்பு' },
    readTime: { en: '5 min read', ta: '5 நிமிட வாசிப்பு' },
    image:
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&fm=webp&q=80',
    title: {
      en: 'Essential Document Verification Before Booking a Plot in Tiruchirappalli',
      ta: 'திருச்சியில் மனை முன்பதிவு செய்வதற்கு முன் சரிபார்க்க வேண்டிய முக்கிய ஆவணங்கள்',
    },
    excerpt: {
      en: 'From DTCP/RERA approval numbers and parent-deed EC checks to road-width standards and patta transfer readiness.',
      ta: 'DTCP/RERA அங்கீகார எண்கள், வில்லங்கச் சான்றிதழ், சாலை அகலம் மற்றும் பட்டா மாற்றம் குறித்த முழுமையான வழிகாட்டி.',
    },
    href: '/explore.html',
  },
  {
    category: { en: 'Land & Investment', ta: 'நிலம் & முதலீடு' },
    readTime: { en: '4 min read', ta: '4 நிமிட வாசிப்பு' },
    image:
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1000&fm=webp&q=80',
    title: {
      en: 'Exploring Namakkal, Karur & Thanjavur Belts for Villa Plots & Farm Lands',
      ta: 'நாமக்கல், கரூர் மற்றும் தஞ்சாவூர் வழித்தடங்களில் வில்லா மனைகள் & பண்ணை நில வாய்ப்புகள்',
    },
    excerpt: {
      en: 'How western and delta corridors balance serene green surroundings, water-table availability, and accessible entry pricing.',
      ta: 'மேற்கு மற்றும் டெல்டா வழித்தடங்களில் பசுமையான சூழல், நீர்வளம் மற்றும் முதலீட்டு நன்மைகள்.',
    },
    href: '/corridor.html?corridor=trichy-namakkal',
  },
];

async function renderHomeBlogs() {
  const grid = document.getElementById('home-blog-grid');
  if (!grid) return;
  const lang = getLang();

  const eyebrowEl = document.getElementById('home-blog-eyebrow');
  const titleEl = document.getElementById('home-blog-title');
  if (eyebrowEl) eyebrowEl.textContent = lang === 'ta' ? 'ஆலோசனை வழிகாட்டி & கட்டுரைகள்' : 'Advisory Guides & Stories';
  if (titleEl) titleEl.textContent = lang === 'ta' ? 'திருச்சி சொத்து & வழித்தடத் தகவல்கள்' : 'Trichy Property & Corridor Insights';

  const posts = await fetchBlogs({ includeDrafts: false });
  const visible = posts.slice(0, 3);

  grid.innerHTML = visible
    .map((post) => {
      const title = (lang === 'ta' && post.titleTa) ? post.titleTa : (post.titleEn || post.title?.[lang] || '');
      const category = (lang === 'ta' && post.categoryTa) ? post.categoryTa : (post.categoryEn || post.category?.[lang] || 'Guide');
      const readTime = (lang === 'ta' && post.readTimeTa) ? post.readTimeTa : (post.readTimeEn || post.readTime?.[lang] || '');
      const excerpt = (lang === 'ta' && post.excerptTa) ? post.excerptTa : (post.excerptEn || post.excerpt?.[lang] || '');
      const img = post.image || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&fm=webp&q=80';
      return `
      <article class="mp-spotlight mp-blog-card bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-xs hover:shadow-md transition-all hover:-translate-y-0.5 flex flex-col">
        <div class="aspect-[16/10] overflow-hidden bg-slate-100">
          <img src="${img}" alt="${title}" loading="lazy" class="w-full h-full object-cover" />
        </div>
        <div class="p-5 flex-1 flex flex-col justify-between space-y-3">
          <div class="space-y-2">
            <div class="flex items-center justify-between text-[11px] font-semibold">
              <span class="px-2.5 py-0.5 rounded-full bg-gold/15 text-navy border border-gold/40">${category}</span>
              <span class="text-navy/60">${readTime}</span>
            </div>
            <h3 class="font-display text-lg font-bold text-navy leading-snug">${title}</h3>
            <p class="text-xs text-navy/75 leading-relaxed line-clamp-3">${excerpt}</p>
          </div>
          <a href="${post.href || '/blog.html'}" class="inline-flex items-center gap-1.5 text-xs font-semibold text-forest hover:underline pt-1">
            ${lang === 'ta' ? 'மேலும் படிக்க' : 'Read Guide'} →
          </a>
        </div>
      </article>`;
    })
    .join('');

  attachSpotlight(grid, '.mp-spotlight');
  inViewReveal(grid.querySelectorAll('.mp-blog-card'), { staggerDelay: 0.06, y: 16 });
}

function renderFeatured() {
  const host = document.getElementById('featured-projects-grid');
  if (!host) return;

  if (!allProjects.length) {
    host.innerHTML = `
      <div class="col-span-full bg-white rounded-xl p-8 border border-navy/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div class="space-y-2 max-w-2xl">
          <h3 class="font-display text-xl font-bold text-navy">${t('common.liveEmptyTitle')}</h3>
          <p class="text-sm text-navy/75">${t('common.liveEmptyDesc')}</p>
        </div>
        <div class="flex flex-wrap gap-3 shrink-0">
          <a href="#home-enquiry" class="px-5 py-2.5 rounded-lg bg-navy text-ivory text-xs font-semibold hover:bg-navy-light">${t('common.enquireNow')}</a>
          <button id="enter-demo-btn" type="button" class="px-5 py-2.5 rounded-lg border border-gold-dark text-navy text-xs font-semibold hover:bg-gold/10 cursor-pointer">${t('common.enterDemo')}</button>
        </div>
      </div>
    `;
    document.getElementById('enter-demo-btn')?.addEventListener('click', () => setDemoPreviewMode(true));
    return;
  }

  const featured = allProjects.filter((p) => p.featured).slice(0, 6);
  const list = featured.length ? featured : allProjects.slice(0, 6);
  host.innerHTML = list.map((p) => renderPropertyCard(p)).join('');
  bindPropertyCardActions(host, openEnquiryModal);
}

const PORTFOLIO_CATEGORIES = [
  { num: '01', en: 'Premium Villa Plots', ta: 'பிரீமியம் வில்லா மனைகள்', href: '/explore.html?type=villa-plot' },
  { num: '02', en: 'Gated Community Plots', ta: 'கேடட் கம்யூனிட்டி மனைகள்', href: '/explore.html?type=gated-community' },
  { num: '03', en: 'DTCP Approved Layouts', ta: 'DTCP அங்கீகார மனைப்பிரிவுகள்', href: '/explore.html?type=dtcp-approved' },
  { num: '04', en: 'RERA Registered Projects', ta: 'RERA பதிவு செய்யப்பட்ட திட்டங்கள்', href: '/explore.html?type=rera-registered' },
  { num: '05', en: 'Residential Investment Plots', ta: 'குடியிருப்பு முதலீட்டு மனைகள்', href: '/explore.html?type=residential-plot' },
  { num: '06', en: 'Highway-Facing Properties', ta: 'நெடுஞ்சாலை முகப்பு சொத்துகள்', href: '/explore.html?type=highway-facing' },
  { num: '07', en: 'Premium Residential Developments', ta: 'பிரீமியம் குடியிருப்பு திட்டங்கள்', href: '/explore.html?type=premium-residential' },
  { num: '08', en: 'Land Investment Opportunities', ta: 'நில முதலீட்டு வாய்ப்புகள்', href: '/explore.html?type=land-investment' },
];

function renderPortfolioCategories() {
  const host = document.getElementById('portfolio-categories-grid');
  if (!host) return;
  const lang = getLang();

  host.innerHTML = PORTFOLIO_CATEGORIES.map(
    (cat) => `
    <a href="${cat.href}" class="group p-4 rounded-xl bg-ivory border border-navy/10 hover:border-gold hover:bg-white transition-all flex items-center gap-3">
      <span class="w-8 h-8 rounded-lg bg-navy text-gold text-xs font-bold flex items-center justify-center shrink-0">${cat.num}</span>
      <span class="text-xs sm:text-sm font-semibold text-navy group-hover:text-forest leading-snug">${cat[lang]}</span>
    </a>`
  ).join('');
}

const CUSTOMER_STORY_SLOTS = [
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

async function renderCustomerStories() {
  const host = document.getElementById('customer-stories-grid');
  if (!host) return;
  const lang = getLang();

  let stories = [];
  try {
    stories = await fetchTestimonials({ includeDrafts: false });
  } catch {
    stories = [];
  }

  if (stories.length) {
    host.innerHTML = stories
      .map((s) => {
        const embedUrl = getEmbedVideoUrl(s.videoUrl);
        const directVideo = isDirectVideoUrl(s.videoUrl);
        const showPhoto = s.consentPhoto && s.photoUrl;
        const showName = s.consentName && s.customerName;
        const showProject = s.consentProject && s.projectName;
        const quote = (lang === 'ta' && s.quoteTa) ? s.quoteTa : (s.quoteEn || s.quoteTa || '');

        let mediaHtml = `
          <div class="aspect-video bg-navy-dark flex items-center justify-center text-gold/80 text-xs p-4 text-center">
            ${lang === 'ta' ? 'வாடிக்கையாளர் கதை' : 'Customer Story'}
          </div>`;

        if (embedUrl) {
          mediaHtml = `
            <div class="aspect-video bg-navy-dark">
              <iframe src="${embedUrl}" title="${showName ? s.customerName : 'Customer Video Testimonial'}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen class="w-full h-full border-0"></iframe>
            </div>`;
        } else if (directVideo) {
          mediaHtml = `
            <div class="aspect-video bg-navy-dark">
              <video src="${s.videoUrl}" controls preload="metadata" class="w-full h-full object-cover"></video>
            </div>`;
        } else if (showPhoto) {
          mediaHtml = `
            <div class="aspect-video bg-navy-dark overflow-hidden">
              <img src="${s.photoUrl}" alt="${showName ? s.customerName : 'Happy Customer'}" loading="lazy" class="w-full h-full object-cover" />
            </div>`;
        }

        return `
        <article class="bg-white rounded-2xl overflow-hidden border border-navy/10 shadow-xs flex flex-col">
          ${mediaHtml}
          <div class="p-4 flex-1 flex flex-col justify-between space-y-3">
            ${quote ? `<p class="text-xs sm:text-sm text-navy/85 leading-relaxed">“${quote}”</p>` : ''}
            <div class="flex items-center gap-3 pt-2 border-t border-navy/10">
              ${
                showPhoto && (embedUrl || directVideo)
                  ? `<img src="${s.photoUrl}" alt="${showName ? s.customerName : 'Customer'}" class="w-9 h-9 rounded-full object-cover border border-gold/40 shrink-0" />`
                  : ''
              }
              <div class="min-w-0">
                ${showName ? `<p class="text-xs font-bold text-navy truncate">${s.customerName}</p>` : ''}
                ${showProject ? `<p class="text-[11px] font-medium text-forest truncate">${s.projectName}</p>` : ''}
                ${!showName && !showProject ? `<p class="text-[11px] text-navy/60">${lang === 'ta' ? 'சரிபார்க்கப்பட்ட வாடிக்கையாளர்' : 'Verified Customer'}</p>` : ''}
              </div>
            </div>
          </div>
        </article>`;
      })
      .join('');
    return;
  }

  host.innerHTML = CUSTOMER_STORY_SLOTS.map(
    (slot) => `
    <article class="bg-white rounded-2xl overflow-hidden border border-navy/10 shadow-xs flex flex-col">
      <div class="aspect-video bg-navy-dark/95 flex flex-col items-center justify-center text-center p-6 gap-2 relative">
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
}

function renderServicesAndJourney() {
  const lang = getLang();
  const servicesHost = document.getElementById('services-grid');
  const journeyHost = document.getElementById('journey-grid');

  const services = [
    {
      title: { en: 'Residential & Villa Plots', ta: 'குடியிருப்பு & வில்லா மனைகள்' },
      desc: {
        en: 'Curated plots and gated developments across 8 Trichy highway corridors.',
        ta: 'திருச்சியின் 8 நெடுஞ்சாலை வழித்தடங்களில் தேர்ந்தெடுக்கப்பட்ட மனைகள்.',
      },
      href: '/explore.html',
    },
    {
      title: { en: 'Farm Lands', ta: 'விவசாய & பண்ணை நிலங்கள்' },
      desc: {
        en: 'Managed agricultural and weekend retreat land opportunities.',
        ta: 'விவசாயம் மற்றும் பண்ணை முதலீட்டுக்கான நில வாய்ப்புகள்.',
      },
      href: '/farmlands.html',
    },
    {
      title: { en: 'House Finding & Resale', ta: 'வீடு & மறுவிற்பனை சேவை' },
      desc: {
        en: 'Guided buyer support for independent homes and verified resale properties.',
        ta: 'தனி வீடுகள் மற்றும் மறுவிற்பனை சொத்துக்களுக்கான வழிகாட்டுதல்.',
      },
      href: '/resale.html',
    },
    {
      title: { en: 'Land Owner Partnership', ta: 'நில உரிமையாளர் கூட்டாண்மை' },
      desc: {
        en: 'Channel marketing and structured buyer outreach for land owners.',
        ta: 'நில உரிமையாளர்களுக்கான விற்பனை மற்றும் சந்தைப்படுத்தல் கூட்டாண்மை.',
      },
      href: '/partnership.html',
    },
  ];

  if (servicesHost) {
    servicesHost.innerHTML = services
      .map(
        (s, idx) => `
      <a href="${s.href}" class="mp-spotlight mp-service-card p-6 rounded-xl bg-ivory border border-navy/10 hover:border-gold transition-all space-y-2.5 group hover:-translate-y-0.5 flex flex-col justify-between">
        <div class="space-y-2">
          <span class="inline-block text-[11px] font-semibold text-gold-dark uppercase tracking-wider">0${idx + 1}</span>
          <h3 class="font-display text-lg font-bold text-navy group-hover:text-forest">${s.title[lang]}</h3>
          <p class="text-xs text-navy/75 leading-relaxed">${s.desc[lang]}</p>
        </div>
        <span class="inline-block text-xs font-semibold text-gold-dark pt-2">${t('common.viewDetails')} →</span>
      </a>`
      )
      .join('');
    attachSpotlight(servicesHost, '.mp-spotlight');
    const serviceCards = servicesHost.querySelectorAll('.mp-service-card');
    if (!prefersReducedMotion() && serviceCards.length) {
      inView(
        servicesHost,
        () => {
          animate(
            serviceCards,
            { opacity: [0, 1], y: [22, 0] },
            { duration: 0.45, delay: stagger(0.22), ease: [0.22, 1, 0.36, 1] }
          );
        },
        { amount: 'some' }
      );
    }
  }

  const steps = [
    {
      num: '01',
      title: { en: 'Requirement & Corridor Match', ta: 'தேவை & வழித்தடத் தேர்வு' },
      desc: {
        en: 'Share your budget, plot size, and preferred highway corridor.',
        ta: 'உங்கள் பட்ஜெட், மனை அளவு மற்றும் வழித்தடத்தைப் பகிருங்கள்.',
      },
    },
    {
      num: '02',
      title: { en: 'Verified Shortlist', ta: 'சரிபார்க்கப்பட்ட பட்டியல்' },
      desc: {
        en: 'Receive curated project options with transparent approval status.',
        ta: 'அங்கீகார நிலையுடன் கூடிய தேர்ந்தெடுக்கப்பட்ட திட்டங்களைப் பெறுங்கள்.',
      },
    },
    {
      num: '03',
      title: { en: 'Guided Site Visit', ta: 'நேரடி தளப் பார்வை' },
      desc: {
        en: 'Experience the location first-hand with our advisory team.',
        ta: 'எங்கள் ஆலோசகருடன் நேரடியாக தளத்தைப் பார்வையிடுங்கள்.',
      },
    },
    {
      num: '04',
      title: { en: 'Documentation & Closing', ta: 'ஆவண சரிபார்ப்பு & பதிவு' },
      desc: {
        en: 'Structured coordination from booking to final registration.',
        ta: 'முன்பதிவு முதல் பத்திரப் பதிவு வரை முழுமையான ஒருங்கிணைப்பு.',
      },
    },
  ];

  if (journeyHost) {
    journeyHost.innerHTML = steps
      .map(
        (st) => `
      <div class="mp-spotlight mp-journey-card p-6 rounded-xl bg-ivory/60 border border-navy/10 space-y-2">
        <span class="mp-step-num font-display text-2xl font-bold text-gold-dark" data-step-target="${parseInt(st.num, 10)}">${st.num}</span>
        <h3 class="font-display text-base font-bold text-navy">${st.title[lang]}</h3>
        <p class="text-xs text-navy/75 leading-relaxed">${st.desc[lang]}</p>
      </div>`
      )
      .join('');
    attachSpotlight(journeyHost, '.mp-spotlight');
    inViewReveal(journeyHost.querySelectorAll('.mp-journey-card'), { staggerDelay: 0.06, y: 16 });
    journeyHost.querySelectorAll('.mp-step-num').forEach((numEl) => {
      const target = Number(numEl.getAttribute('data-step-target') || 1);
      animateNumber(numEl, target, { duration: 0.7, pad: 2 });
    });
  }
}

function mountHomeEnquiry() {
  const host = document.getElementById('home-enquiry-form-host');
  renderEnquiryForm({ container: host, mode: activeTab, source: 'homepage' });

  document.querySelectorAll('[data-enquiry-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.getAttribute('data-enquiry-tab');
      document.querySelectorAll('[data-enquiry-tab]').forEach((b) => {
        const isActive = b.getAttribute('data-enquiry-tab') === activeTab;
        b.className = isActive
          ? 'px-4 py-2 rounded-lg text-xs font-semibold bg-navy text-ivory cursor-pointer'
          : 'px-4 py-2 rounded-lg text-xs font-semibold bg-white text-navy border border-navy/20 cursor-pointer';
      });
      renderEnquiryForm({ container: host, mode: activeTab, source: 'homepage' });
    });
  });
}

document.getElementById('home-search-form')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const params = new URLSearchParams();
  if (fd.get('corridor')) params.set('corridor', fd.get('corridor'));
  if (fd.get('type')) params.set('type', fd.get('type'));
  if (fd.get('proximity')) params.set('proximity', fd.get('proximity'));
  if (fd.get('q')) params.set('q', fd.get('q'));
  window.location.href = `/explore.html?${params.toString()}`;
});

async function boot() {
  initCarousel();
  populateSearchCorridors();
  renderCorridorHub();
  renderHomeBlogs();
  renderPortfolioCategories();
  renderCustomerStories();
  renderServicesAndJourney();
  mountHomeEnquiry();
  allProjects = await fetchProjects({ includeDrafts: false });
  renderDistrictHighlightedProperties(selectedDistrictId);
  renderFeatured();
  applyTranslations();
  textEffect(document.getElementById('hero-headline'), { staggerDelay: 0.055, delay: 0.05 });
  inViewTextEffect('.mp-text-reveal', { staggerDelay: 0.04, delay: 0.03 });
}

subscribeLanguage(() => {
  populateSearchCorridors();
  renderCorridorHub();
  renderHomeBlogs();
  renderPortfolioCategories();
  renderCustomerStories();
  renderFeatured();
  renderServicesAndJourney();
  mountHomeEnquiry();
  applyTranslations();
  const h1 = document.getElementById('hero-headline');
  if (h1) {
    delete h1.dataset.mpTextOriginal;
    textEffect(h1, { staggerDelay: 0.045, delay: 0.02 });
  }
  document.querySelectorAll('.mp-text-reveal').forEach((el) => {
    delete el.dataset.mpTextOriginal;
  });
  inViewTextEffect('.mp-text-reveal', { staggerDelay: 0.035, delay: 0.02 });
});

boot();
