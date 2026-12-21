import { initLayout } from '../components/layout.js';
import { getLang, subscribeLanguage } from '../i18n.js';
import { attachSpotlight, inViewReveal } from '../utils/motionPrimitives.js';

initLayout('blog');

const BLOG_POSTS = [
  {
    id: 'chennai-madurai-corridors',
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
    id: 'dtcp-rera-checklist',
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
    id: 'namakkal-karur-farmlands',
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

function renderBlog() {
  const lang = getLang();
  const titleEl = document.getElementById('blog-title');
  const subtitleEl = document.getElementById('blog-subtitle');
  const eyebrowEl = document.getElementById('blog-eyebrow');
  const grid = document.getElementById('blog-grid');
  if (!grid) return;

  if (eyebrowEl) eyebrowEl.textContent = lang === 'ta' ? 'ஆலோசனை வழிகாட்டி & கட்டுரைகள்' : 'Advisory Guides & Stories';
  if (titleEl) titleEl.textContent = lang === 'ta' ? 'திருச்சி சொத்து & வழித்தடத் தகவல்கள்' : 'Trichy Property & Corridor Insights';
  if (subtitleEl) {
    subtitleEl.textContent =
      lang === 'ta'
        ? 'திருச்சிராப்பள்ளியில் நம்பிக்கையுடன் நிலம் வாங்க உதவும் வழிகாட்டிகள் மற்றும் வழித்தட ஆய்வுகள்.'
        : 'Practical checklists and corridor analyses to help families and investors make confident land decisions across Tiruchirappalli.';
  }

  grid.innerHTML = BLOG_POSTS.map(
    (post) => `
    <article class="mp-spotlight mp-blog-card bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-xs hover:shadow-md transition-all hover:-translate-y-0.5 flex flex-col">
      <div class="aspect-[16/10] overflow-hidden bg-slate-100">
        <img src="${post.image}" alt="${post.title[lang]}" loading="lazy" class="w-full h-full object-cover" />
      </div>
      <div class="p-6 flex-1 flex flex-col justify-between space-y-4">
        <div class="space-y-2.5">
          <div class="flex items-center justify-between text-[11px] font-semibold">
            <span class="px-2.5 py-0.5 rounded-full bg-gold/15 text-navy border border-gold/40">${post.category[lang]}</span>
            <span class="text-navy/60">${post.readTime[lang]}</span>
          </div>
          <h2 class="font-display text-xl font-bold text-navy leading-snug">${post.title[lang]}</h2>
          <p class="text-xs text-navy/75 leading-relaxed">${post.excerpt[lang]}</p>
        </div>
        <a href="${post.href}" class="inline-flex items-center gap-1.5 text-xs font-semibold text-forest hover:underline pt-1">
          ${lang === 'ta' ? 'மேலும் படிக்க' : 'Read Guide'} →
        </a>
      </div>
    </article>
  `
  ).join('');

  attachSpotlight(grid, '.mp-spotlight');
  inViewReveal(grid.querySelectorAll('.mp-blog-card'), { staggerDelay: 0.06, y: 16 });
}

subscribeLanguage(renderBlog);
renderBlog();
