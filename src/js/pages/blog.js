import { initLayout } from '../components/layout.js';
import { getLang, subscribeLanguage } from '../i18n.js';
import { fetchBlogs } from '../services/blogService.js';
import { attachSpotlight, inViewReveal } from '../utils/motionPrimitives.js';

initLayout('blog');

async function renderBlog() {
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

  const posts = await fetchBlogs({ includeDrafts: false });

  if (!posts.length) {
    grid.innerHTML = `<p class="col-span-full text-sm text-navy/70">${lang === 'ta' ? 'கட்டுரைகள் விரைவில் பதிவேற்றப்படும்.' : 'Advisory guides will be published soon.'}</p>`;
    return;
  }

  grid.innerHTML = posts
    .map((post) => {
      const title = (lang === 'ta' && post.titleTa) ? post.titleTa : post.titleEn;
      const category = (lang === 'ta' && post.categoryTa) ? post.categoryTa : post.categoryEn;
      const readTime = (lang === 'ta' && post.readTimeTa) ? post.readTimeTa : post.readTimeEn;
      const excerpt = (lang === 'ta' && post.excerptTa) ? post.excerptTa : post.excerptEn;
      const img = post.image || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&fm=webp&q=80';
      return `
      <article class="mp-spotlight mp-blog-card bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-xs hover:shadow-md transition-all hover:-translate-y-0.5 flex flex-col">
        <div class="aspect-[16/10] overflow-hidden bg-slate-100">
          <img src="${img}" alt="${title}" loading="lazy" class="w-full h-full object-cover" />
        </div>
        <div class="p-6 flex-1 flex flex-col justify-between space-y-4">
          <div class="space-y-2.5">
            <div class="flex items-center justify-between text-[11px] font-semibold">
              <span class="px-2.5 py-0.5 rounded-full bg-gold/15 text-navy border border-gold/40">${category || 'Guide'}</span>
              <span class="text-navy/60">${readTime || ''}</span>
            </div>
            <h2 class="font-display text-xl font-bold text-navy leading-snug">${title}</h2>
            <p class="text-xs text-navy/75 leading-relaxed">${excerpt}</p>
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

subscribeLanguage(renderBlog);
renderBlog();
