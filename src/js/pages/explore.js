import { initLayout } from '../components/layout.js';
import { CORRIDORS } from '../data/corridors.js';
import { fetchProjects, setDemoPreviewMode } from '../services/propertyService.js';
import { filterProperties } from '../data/properties.js';
import { renderPropertyCard, bindPropertyCardActions } from '../components/propertyCard.js';
import { openEnquiryModal } from '../components/enquiryModal.js';
import { getLang, subscribeLanguage, t } from '../i18n.js';

initLayout('explore');

let allProjects = [];
const params = new URLSearchParams(window.location.search);

const corridorEl = document.getElementById('filter-corridor');
const typeEl = document.getElementById('filter-type');
const proximityEl = document.getElementById('filter-proximity');
const queryEl = document.getElementById('filter-query');
const gridEl = document.getElementById('explore-grid');
const countEl = document.getElementById('explore-count');

function populateCorridors() {
  const lang = getLang();
  const prev = corridorEl.value || params.get('corridor') || '';
  corridorEl.innerHTML = `
    <option value="">${t('common.allCorridors')}</option>
    ${CORRIDORS.map(
      (c) => `<option value="${c.slug}" ${c.slug === prev ? 'selected' : ''}>${c.name[lang]}</option>`
    ).join('')}
  `;
}

function renderList() {
  if (!allProjects.length) {
    countEl.textContent = '';
    gridEl.innerHTML = `
      <div class="col-span-full bg-white rounded-xl p-8 border border-navy/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div class="space-y-2 max-w-2xl">
          <h2 class="font-display text-xl font-bold text-navy">${t('common.liveEmptyTitle')}</h2>
          <p class="text-sm text-navy/75">${t('common.liveEmptyDesc')}</p>
        </div>
        <div class="flex flex-wrap gap-3 shrink-0">
          <a href="/contact.html#enquiry" class="px-5 py-2.5 rounded-lg bg-navy text-ivory text-xs font-semibold">${t('common.enquireNow')}</a>
          <button id="explore-enter-demo" type="button" class="px-5 py-2.5 rounded-lg border border-gold-dark text-navy text-xs font-semibold hover:bg-gold/10 cursor-pointer">${t('common.enterDemo')}</button>
        </div>
      </div>
    `;
    document.getElementById('explore-enter-demo')?.addEventListener('click', () => setDemoPreviewMode(true));
    return;
  }

  const filtered = filterProperties(allProjects, {
    corridor: corridorEl.value,
    type: typeEl.value,
    proximity: proximityEl.value,
    query: queryEl.value,
  });

  countEl.textContent = `${filtered.length} ${getLang() === 'ta' ? 'திட்டங்கள்' : 'Listings'}`;

  if (!filtered.length) {
    gridEl.innerHTML = `<div class="col-span-full p-10 text-center bg-white rounded-xl border border-navy/10 text-sm text-navy/70">${t('common.noResults')}</div>`;
    return;
  }

  gridEl.innerHTML = filtered.map((p) => renderPropertyCard(p)).join('');
  bindPropertyCardActions(gridEl, openEnquiryModal);
}

async function boot() {
  populateCorridors();
  if (params.get('type')) typeEl.value = params.get('type');
  if (params.get('proximity')) proximityEl.value = params.get('proximity');
  if (params.get('q')) queryEl.value = params.get('q');

  allProjects = await fetchProjects({ includeDrafts: false });
  renderList();

  [corridorEl, typeEl, proximityEl].forEach((el) => el.addEventListener('change', renderList));
  queryEl.addEventListener('input', renderList);
}

subscribeLanguage(() => {
  populateCorridors();
  renderList();
});

boot();
