import { initLayout } from '../components/layout.js';
import { CORRIDORS } from '../data/corridors.js';
import { fetchProjects, setDemoPreviewMode } from '../services/propertyService.js';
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
    <div class="bg-white rounded-2xl p-4 sm:p-6 border border-navy/10 shadow-sm space-y-5">
      <!-- Clean Interactive Corridor Filter Pills -->
      <div class="flex flex-wrap items-center gap-2" role="tablist" aria-label="Highway Corridors">
        ${CORRIDORS.map((c) => {
          const isSelected = c.id === activeCorridor.id;
          return `
            <button
              type="button"
              role="tab"
              aria-selected="${isSelected}"
              data-map-district="${c.id}"
              class="px-3.5 py-2 rounded-full font-sans text-xs font-semibold transition-all cursor-pointer border ${
                isSelected
                  ? 'bg-navy text-gold border-navy shadow-xs'
                  : 'bg-ivory/70 text-navy border-navy/15 hover:border-gold hover:bg-ivory'
              }">
              ${c.shortName[lang]} <span class="opacity-65 text-[10px] ml-1">${c.highwayCode}</span>
            </button>
          `;
        }).join('')}
      </div>

      <!-- Selected Corridor Summary Bar -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-ivory rounded-xl p-4 sm:p-5 border border-gold/25">
        <div class="space-y-1 max-w-2xl">
          <div class="flex items-center gap-2 font-sans">
            <span class="text-[11px] font-semibold text-forest uppercase tracking-wider">${activeCorridor.highwayCode}</span>
          </div>
          <h3 class="font-display text-xl sm:text-2xl font-bold text-navy">${activeCorridor.name[lang]}</h3>
          <p class="text-xs sm:text-sm text-navy/75 font-sans">${activeCorridor.description[lang]}</p>
        </div>
        <div class="flex flex-wrap gap-2 shrink-0">
          <a href="/corridor.html?corridor=${activeCorridor.slug}&proximity=on-road" class="px-4 py-2 rounded-lg bg-navy text-ivory text-xs font-semibold hover:bg-navy-light transition-colors">${t('common.onRoad')}</a>
          <a href="/corridor.html?corridor=${activeCorridor.slug}&proximity=near-highway" class="px-4 py-2 rounded-lg border border-navy/20 bg-white text-navy text-xs font-semibold hover:border-gold transition-colors">${t('common.nearHighway')}</a>
          <a href="/corridor.html?corridor=${activeCorridor.slug}" class="px-4 py-2 rounded-lg bg-gold text-navy text-xs font-semibold hover:bg-gold-light transition-colors">${t('common.viewDetails')} →</a>
        </div>
      </div>

      <!-- Highlighted Properties in Selected Corridor -->
      <div class="space-y-4">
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

function renderHomeBlogs() {
  const grid = document.getElementById('home-blog-grid');
  if (!grid) return;
  const lang = getLang();

  const eyebrowEl = document.getElementById('home-blog-eyebrow');
  const titleEl = document.getElementById('home-blog-title');
  if (eyebrowEl) eyebrowEl.textContent = lang === 'ta' ? 'ஆலோசனை வழிகாட்டி & கட்டுரைகள்' : 'Advisory Guides & Stories';
  if (titleEl) titleEl.textContent = lang === 'ta' ? 'திருச்சி சொத்து & வழித்தடத் தகவல்கள்' : 'Trichy Property & Corridor Insights';

  grid.innerHTML = HOME_BLOG_POSTS.slice(0, 3)
    .map(
      (post) => `
      <article class="mp-spotlight mp-blog-card bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-xs hover:shadow-md transition-all hover:-translate-y-0.5 flex flex-col">
        <div class="aspect-[16/10] overflow-hidden bg-slate-100">
          <img src="${post.image}" alt="${post.title[lang]}" loading="lazy" class="w-full h-full object-cover" />
        </div>
        <div class="p-5 flex-1 flex flex-col justify-between space-y-3">
          <div class="space-y-2">
            <div class="flex items-center justify-between text-[11px] font-semibold">
              <span class="px-2.5 py-0.5 rounded-full bg-gold/15 text-navy border border-gold/40">${post.category[lang]}</span>
              <span class="text-navy/60">${post.readTime[lang]}</span>
            </div>
            <h3 class="font-display text-lg font-bold text-navy leading-snug">${post.title[lang]}</h3>
            <p class="text-xs text-navy/75 leading-relaxed line-clamp-3">${post.excerpt[lang]}</p>
          </div>
          <a href="${post.href}" class="inline-flex items-center gap-1.5 text-xs font-semibold text-forest hover:underline pt-1">
            ${lang === 'ta' ? 'மேலும் படிக்க' : 'Read Guide'} →
          </a>
        </div>
      </article>
    `
    )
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

const GOOGLE_REVIEWS = [
  {
    name: 'Senthil Kumar R.',
    location: 'Samayapuram, Trichy',
    date: '2 weeks ago',
    rating: 5,
    text: {
      en: 'Mr. Narayanasamy guided us clearly through every DTCP document and arranged a smooth site visit on the Trichy–Chennai highway. Zero pressure and honest advice.',
      ta: 'திருச்சி–சென்னை நெடுஞ்சாலையில் உள்ள மனைக்கான அனைத்து DTCP ஆவணங்களையும் தெளிவாக விளக்கி நேர்மையான ஆலோசனை வழங்கினார்.',
    },
  },
  {
    name: 'Priya Venkatesh',
    location: 'Thillai Nagar, Trichy',
    date: '1 month ago',
    rating: 5,
    text: {
      en: 'Very professional channel partner. They helped our family shortlist two gated community villa plots near Panjappur and coordinated everything until registration.',
      ta: 'பஞ்சப்பூர் அருகே வில்லா மனை தேர்வு செய்வதில் இருந்து பத்திரப் பதிவு வரை மிகச் சிறப்பாக வழிகாட்டினார்கள்.',
    },
  },
  {
    name: 'Karthikeyan M.',
    location: 'K.K. Nagar, Trichy',
    date: '1 month ago',
    rating: 5,
    text: {
      en: 'Transparent pricing and genuine corridor insights. We appreciated how they compared on-road vs near-highway plots before we finalized our investment.',
      ta: 'விலை மற்றும் வழித்தட வளர்ச்சி குறித்த வெளிப்படையான தகவல்கள் எங்கள் முதலீட்டு முடிவுக்குப் பெரிதும் உதவியது.',
    },
  },
  {
    name: 'Meenakshi Sundaram',
    location: 'Srirangam, Trichy',
    date: '2 months ago',
    rating: 5,
    text: {
      en: 'Reliable team for both residential plots and farm land enquiries. Prompt WhatsApp updates and punctual site visit coordination.',
      ta: 'குடியிருப்பு மனைகள் மற்றும் பண்ணை நிலத் தகவல்களுக்கு மிகவும் நம்பகமான ஆலோசனைக் குழு.',
    },
  },
  {
    name: 'Aravind Raj',
    location: 'Cantonment, Trichy',
    date: '3 months ago',
    rating: 5,
    text: {
      en: 'Unlike typical brokers, Dream Home Finder focuses on clear legal verification and long-term value. Highly recommended for Trichy buyers.',
      ta: 'சட்டப்பூர்வ ஆவண சரிபார்ப்பு மற்றும் நீண்டகால மதிப்பிற்கு முன்னுரிமை அளிக்கும் சிறந்த நிறுவனம்.',
    },
  },
];

function renderGoogleReviews() {
  const host = document.getElementById('google-reviews-marquee');
  if (!host) return;
  const lang = getLang();

  const eyebrowEl = document.getElementById('reviews-eyebrow');
  const titleEl = document.getElementById('reviews-title');
  if (eyebrowEl) eyebrowEl.textContent = lang === 'ta' ? 'கூகுள் வாடிக்கையாளர் மதிப்புரைகள்' : 'Google Client Reviews';
  if (titleEl) titleEl.textContent = lang === 'ta' ? 'திருச்சி குடும்பங்களின் நம்பிக்கைக்குரிய தேர்வு' : 'Trusted by Families Across Trichy';

  const cardHtml = (rev) => `
    <article class="w-[300px] sm:w-[340px] shrink-0 bg-white rounded-2xl p-5 border border-navy/10 shadow-xs flex flex-col justify-between space-y-3 mx-2.5">
      <div class="space-y-2.5">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-1 text-gold text-sm tracking-tight" aria-label="5 out of 5 stars">★★★★★</div>
          <span class="text-[11px] font-medium text-navy/55">Google • ${rev.date}</span>
        </div>
        <p class="text-xs sm:text-sm text-navy/80 leading-relaxed line-clamp-4">“${rev.text[lang]}”</p>
      </div>
      <div class="pt-2 border-t border-navy/10 flex items-center justify-between">
        <div>
          <p class="text-xs font-bold text-navy">${rev.name}</p>
          <p class="text-[11px] text-navy/60">${rev.location}</p>
        </div>
        <span class="w-7 h-7 rounded-full bg-navy/5 text-navy font-bold text-xs flex items-center justify-center">${rev.name.charAt(0)}</span>
      </div>
    </article>
  `;

  const allCards = GOOGLE_REVIEWS.map(cardHtml).join('');
  host.innerHTML = `
    <div class="mp-marquee-track">
      <div class="flex">${allCards}</div>
      <div class="flex" aria-hidden="true">${allCards}</div>
    </div>
  `;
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
  renderGoogleReviews();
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
  renderGoogleReviews();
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
