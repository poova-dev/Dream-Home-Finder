import { initLayout } from '../components/layout.js';
import { CORRIDORS, getCorridorBySlug } from '../data/corridors.js';
import { fetchProjects, setDemoPreviewMode } from '../services/propertyService.js';
import { filterProperties } from '../data/properties.js';
import { renderPropertyCard, bindPropertyCardActions } from '../components/propertyCard.js';
import { openEnquiryModal } from '../components/enquiryModal.js';
import { getLang, subscribeLanguage, t } from '../i18n.js';

initLayout('explore');

function resolveSlug() {
  const params = new URLSearchParams(window.location.search);
  const qSlug = params.get('corridor');
  if (qSlug) return qSlug;
  const parts = window.location.pathname.split('/').filter(Boolean);
  if (parts[0] === 'corridor' && parts[1]) return parts[1];
  return 'trichy-chennai';
}

let allProjects = [];
let selectedProximity = new URLSearchParams(window.location.search).get('proximity') || '';

function renderPage() {
  const lang = getLang();
  const slug = resolveSlug();
  const corridor = getCorridorBySlug(slug) || CORRIDORS[0];

  document.title = `${corridor.name[lang]} | Dream Home Finder`;
  const canonical = document.querySelector('link[rel="canonical"]');
  if (canonical) canonical.setAttribute('href', `https://dreamhomefinder.in/corridor/${corridor.slug}`);

  const hero = document.getElementById('corridor-hero');
  hero.innerHTML = `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
      <div class="flex flex-wrap items-center gap-2 text-xs">
        <span class="px-2.5 py-1 rounded bg-gold/20 text-gold font-mono">${corridor.highwayCode}</span>
        ${corridor.isPriority ? `<span class="px-2.5 py-1 rounded bg-gold text-navy font-semibold">${t('common.priorityBadge')}</span>` : ''}
      </div>
      <h1 class="font-display text-3xl sm:text-5xl font-bold">${corridor.name[lang]}</h1>
      <p class="text-sm sm:text-base text-ivory/80 max-w-2xl">${corridor.description[lang]}</p>
    </div>
  `;

  const pills = document.getElementById('corridor-pills');
  pills.innerHTML = CORRIDORS.map(
    (c) => `
    <a href="/corridor.html?corridor=${c.slug}" class="px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
      c.slug === corridor.slug
        ? 'bg-navy text-gold border border-gold'
        : 'bg-white text-navy border border-navy/15 hover:border-gold'
    }">
      ${c.shortName[lang]}
    </a>
  `
  ).join('');

  const proxHost = document.getElementById('corridor-proximity-pills');
  proxHost.innerHTML = [
    { val: '', label: t('common.allProximity') },
    { val: 'on-road', label: t('common.onRoad') },
    { val: 'near-highway', label: t('common.nearHighway') },
  ]
    .map(
      (item) => `
    <button type="button" data-prox-filter="${item.val}" class="px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
      selectedProximity === item.val
        ? 'bg-forest text-ivory'
        : 'bg-white text-navy border border-navy/15 hover:border-forest'
    }">${item.label}</button>`
    )
    .join('');

  proxHost.querySelectorAll('[data-prox-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedProximity = btn.getAttribute('data-prox-filter');
      renderPage();
    });
  });

  const grid = document.getElementById('corridor-listings');
  if (!allProjects.length) {
    grid.innerHTML = `
      <div class="col-span-full bg-white rounded-xl p-8 border border-navy/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div class="space-y-2 max-w-2xl">
          <h2 class="font-display text-xl font-bold text-navy">${t('common.liveEmptyTitle')}</h2>
          <p class="text-sm text-navy/75">${t('common.liveEmptyDesc')}</p>
        </div>
        <div class="flex flex-wrap gap-3 shrink-0">
          <a href="/contact.html#enquiry" class="px-5 py-2.5 rounded-lg bg-navy text-ivory text-xs font-semibold">${t('common.enquireNow')}</a>
          <button id="corridor-enter-demo" type="button" class="px-5 py-2.5 rounded-lg border border-gold-dark text-navy text-xs font-semibold hover:bg-gold/10 cursor-pointer">${t('common.enterDemo')}</button>
        </div>
      </div>
    `;
    document.getElementById('corridor-enter-demo')?.addEventListener('click', () => setDemoPreviewMode(true));
    return;
  }

  const list = filterProperties(allProjects, {
    corridor: corridor.slug,
    proximity: selectedProximity,
  });

  if (!list.length) {
    grid.innerHTML = `<div class="col-span-full p-10 text-center bg-white rounded-xl border border-navy/10 text-sm text-navy/70">${t('common.noResults')}</div>`;
    return;
  }

  grid.innerHTML = list.map((p) => renderPropertyCard(p)).join('');
  bindPropertyCardActions(grid, (opts) =>
    openEnquiryModal({ ...opts, defaultCorridor: corridor.slug })
  );
}

async function boot() {
  allProjects = await fetchProjects({ includeDrafts: false });
  renderPage();
}

subscribeLanguage(renderPage);
boot();
