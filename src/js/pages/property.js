import { initLayout } from '../components/layout.js';
import { fetchProjectByRef, setDemoPreviewMode } from '../services/propertyService.js';
import { getCorridorBySlug } from '../data/corridors.js';
import { PROPERTY_TYPE_LABELS, PROXIMITY_LABELS } from '../data/properties.js';
import { renderEnquiryForm, openEnquiryModal } from '../components/enquiryModal.js';
import { buildWhatsAppUrl } from '../services/enquiryService.js';
import { getLang, subscribeLanguage, t } from '../i18n.js';

initLayout('explore');

function resolveRef() {
  const params = new URLSearchParams(window.location.search);
  const ref = params.get('ref');
  if (ref) return ref;
  const parts = window.location.pathname.split('/').filter(Boolean);
  if (parts[0] === 'property' && parts[1]) return parts[1];
  return 'DHF-CHN-001';
}

let property = null;

function renderDetail() {
  const root = document.getElementById('property-detail-root');
  if (!property) {
    root.innerHTML = `
      <div class="bg-white rounded-xl p-10 text-center border border-navy/10 space-y-4 max-w-2xl mx-auto">
        <h1 class="font-display text-2xl font-bold text-navy">${t('common.liveEmptyTitle')}</h1>
        <p class="text-sm text-navy/75">${t('common.liveEmptyDesc')}</p>
        <div class="flex flex-wrap justify-center gap-3 pt-2">
          <a href="/explore.html" class="px-5 py-2.5 rounded-lg bg-navy text-ivory text-xs font-semibold">${t('common.backToExplore')}</a>
          <button id="prop-enter-demo" type="button" class="px-5 py-2.5 rounded-lg border border-gold-dark text-navy text-xs font-semibold cursor-pointer">${t('common.enterDemo')}</button>
        </div>
      </div>`;
    document.getElementById('prop-enter-demo')?.addEventListener('click', () => setDemoPreviewMode(true));
    return;
  }

  const lang = getLang();
  const corridor = getCorridorBySlug(property.corridorId);
  const typeLabel = PROPERTY_TYPE_LABELS[property.propertyType]?.[lang] || property.propertyType;
  const proxLabel = PROXIMITY_LABELS[property.highwayProximity]?.[lang] || '';
  const isDraft = property.status !== 'published';
  const waHref = buildWhatsAppUrl(
    `Hello Dream Home Finder, I would like verified details and site visit info for ${property.refId}.`
  );

  document.title = `${property.title[lang]} (${property.refId}) | Dream Home Finder`;

  root.innerHTML = `
    <div class="space-y-8">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <a href="/explore.html" class="text-xs font-semibold text-navy/70 hover:text-navy">← ${t('common.backToExplore')}</a>
        <div class="flex items-center gap-2">
          ${
            !isDraft
              ? `<span class="px-3 py-1 rounded text-xs font-semibold bg-forest text-ivory">
                  ${t('common.verifiedBadge')}
                </span>`
              : ''
          }
          <span class="px-3 py-1 rounded bg-navy text-gold font-mono text-xs">${property.refId}</span>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div class="lg:col-span-7 space-y-6">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            ${(property.images || [])
              .map(
                (src, idx) => `
              <div class="${idx === 0 ? 'sm:col-span-2 aspect-[16/9]' : 'aspect-[16/10]'} rounded-xl overflow-hidden bg-navy/5 border border-navy/10">
                <img src="${src}" alt="${property.title[lang]}" loading="${idx === 0 ? 'eager' : 'lazy'}" class="w-full h-full object-cover" />
              </div>`
              )
              .join('')}
          </div>

          <div class="bg-white rounded-xl p-6 sm:p-8 border border-navy/10 space-y-6">
            <div>
              <div class="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-forest">
                <span>${typeLabel}</span>
                ${proxLabel ? `<span class="text-navy/40">•</span><span class="text-navy">${proxLabel}</span>` : ''}
              </div>
              <h1 class="font-display text-2xl sm:text-3xl font-bold text-navy mt-1">${property.title[lang]}</h1>
              <p class="text-sm text-navy/70 mt-1">${property.generalLocation[lang]}</p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-navy/10 text-sm">
              <div class="p-4 rounded-lg bg-ivory">
                <span class="block text-xs text-navy/60">${t('common.corridor')}</span>
                <strong class="text-navy">${corridor ? corridor.name[lang] : property.corridorId}</strong>
              </div>
              <div class="p-4 rounded-lg bg-ivory">
                <span class="block text-xs text-navy/60">${t('common.price')}</span>
                <strong class="text-navy">${property.verifiedPrice[lang]}</strong>
              </div>
              <div class="p-4 rounded-lg bg-ivory">
                <span class="block text-xs text-navy/60">${t('common.plotSizes')}</span>
                <strong class="text-navy">${property.plotSizes[lang]}</strong>
              </div>
              <div class="p-4 rounded-lg bg-ivory">
                <span class="block text-xs text-navy/60">${t('common.approval')}</span>
                <strong class="text-navy">${property.approvalInfo[lang]}</strong>
              </div>
            </div>

            <div class="space-y-3 pt-4 border-t border-navy/10">
              <h2 class="font-display text-lg font-bold text-navy">${t('common.amenities')}</h2>
              <ul class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-navy/85">
                ${(property.amenities?.[lang] || [])
                  .map((am) => `<li class="flex items-center gap-2"><span class="text-forest">✓</span><span>${am}</span></li>`)
                  .join('')}
              </ul>
            </div>
          </div>
        </div>

        <div class="lg:col-span-5 space-y-6">
          <div class="bg-navy text-ivory rounded-xl p-6 space-y-4 border border-gold/30">
            <h2 class="font-display text-xl font-bold text-gold">${t('common.bookSiteVisit')} / ${t('common.requestBrochure')}</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button id="btn-request-brochure" type="button" class="px-4 py-3 rounded-lg bg-gold text-navy font-semibold text-xs hover:bg-gold-light cursor-pointer">
                ${t('common.requestBrochure')}
              </button>
              <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="text-center px-4 py-3 rounded-lg bg-forest text-ivory font-semibold text-xs hover:bg-forest-light">
                ${t('common.whatsappEnquire')}
              </a>
            </div>
            <a href="tel:+917406166611" class="block text-center px-4 py-3 rounded-lg border border-ivory/30 text-ivory font-semibold text-xs hover:border-gold">
              ${t('common.callNow')}
            </a>
          </div>

          <div class="bg-white rounded-xl p-6 border border-navy/10 shadow-sm">
            <h3 class="font-display text-lg font-bold text-navy mb-4">${t('common.bookSiteVisit')}</h3>
            <div id="property-enquiry-host"></div>
          </div>
        </div>
      </div>
    </div>
  `;

  document.getElementById('btn-request-brochure')?.addEventListener('click', () => {
    openEnquiryModal({
      mode: 'brochure',
      defaultRef: property.refId,
      defaultCorridor: property.corridorId,
    });
  });

  renderEnquiryForm({
    container: document.getElementById('property-enquiry-host'),
    mode: 'site-visit',
    defaultRef: property.refId,
    defaultCorridor: property.corridorId,
    source: `property:${property.refId}`,
  });
}

async function boot() {
  property = await fetchProjectByRef(resolveRef(), { includeDrafts: false });
  renderDetail();
}

subscribeLanguage(renderDetail);
boot();
