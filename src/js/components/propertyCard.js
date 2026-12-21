import { getLang, t } from '../i18n.js';
import { getCorridorBySlug } from '../data/corridors.js';
import { PROPERTY_TYPE_LABELS, PROXIMITY_LABELS } from '../data/properties.js';
import { buildWhatsAppUrl } from '../services/enquiryService.js';
import { attachSpotlight, inViewReveal } from '../utils/motionPrimitives.js';

export function renderPropertyCard(property) {
  const lang = getLang();
  const corridor = getCorridorBySlug(property.corridorId);
  const typeLabel = PROPERTY_TYPE_LABELS[property.propertyType]?.[lang] || property.propertyType;
  const proxLabel = PROXIMITY_LABELS[property.highwayProximity]?.[lang] || '';
  const isDraft = property.status !== 'published';
  const imgUrl =
    property.images?.[0] ||
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&fm=webp&q=80';
  const waMsg = `Hello Dream Home Finder, I am interested in Reference ID: ${property.refId} (${property.title.en}). Please share verified details.`;

  return `
    <article class="mp-spotlight mp-property-card group bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-xs hover:shadow-md transition-all duration-300 hover:-translate-y-0.5 flex flex-col">
      <div class="relative aspect-[16/10] overflow-hidden bg-slate-100">
        <img
          src="${imgUrl}"
          alt="${property.title[lang]}"
          loading="lazy"
          width="640"
          height="400"
          class="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
        />
        <div class="absolute top-3 left-3 flex flex-wrap gap-1.5">
          ${
            !isDraft
              ? `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold shadow-xs bg-forest text-ivory">
                  ${t('common.verifiedBadge')}
                </span>`
              : ''
          }
          ${
            proxLabel
              ? `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/95 text-navy border border-navy/15 shadow-xs">${proxLabel}</span>`
              : ''
          }
        </div>
        <span class="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-navy/90 text-ivory text-[11px] font-mono font-semibold tracking-wider shadow-xs">
          ${property.refId}
        </span>
      </div>

      <div class="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div class="space-y-1.5">
          <div class="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider">
            <span class="text-forest">${typeLabel}</span>
            <span class="text-navy/60">${corridor ? corridor.shortName[lang] : ''}</span>
          </div>
          <h3 class="font-display text-lg font-bold text-navy leading-snug">
            <a href="/property.html?ref=${encodeURIComponent(property.refId)}" class="hover:text-forest transition-colors">${property.title[lang]}</a>
          </h3>
          <p class="text-xs text-navy/70">${property.generalLocation[lang]}</p>
        </div>

        <div class="pt-3 border-t border-navy/10 space-y-1.5 text-xs">
          <div class="flex justify-between gap-2">
            <span class="text-navy/60">${t('common.price')}:</span>
            <span class="font-semibold text-navy text-right">${property.verifiedPrice[lang]}</span>
          </div>
          <div class="flex justify-between gap-2">
            <span class="text-navy/60">${t('common.plotSizes')}:</span>
            <span class="font-medium text-navy text-right">${property.plotSizes[lang]}</span>
          </div>
          <div class="flex justify-between gap-2">
            <span class="text-navy/60">${t('common.approval')}:</span>
            <span class="font-medium text-navy text-right">${property.approvalInfo[lang]}</span>
          </div>
        </div>

        <div class="pt-2 grid grid-cols-2 gap-2">
          <a
            href="/property.html?ref=${encodeURIComponent(property.refId)}"
            class="text-center px-3 py-2 rounded-lg bg-navy text-ivory text-xs font-semibold hover:bg-navy-light transition-colors"
          >
            ${t('common.enquireNow')}
          </a>
          <button
            type="button"
            data-brochure-ref="${property.refId}"
            class="px-3 py-2 rounded-lg border border-gold-dark/50 text-navy text-xs font-semibold hover:bg-gold/10 transition-colors cursor-pointer"
          >
            ${t('common.requestBrochure')}
          </button>
          <button
            type="button"
            data-visit-ref="${property.refId}"
            class="px-3 py-2 rounded-lg border border-navy/20 text-navy text-xs font-medium hover:border-navy transition-colors cursor-pointer"
          >
            ${t('common.bookSiteVisit')}
          </button>
          <a
            href="${buildWhatsAppUrl(waMsg)}"
            target="_blank"
            rel="noopener noreferrer"
            class="text-center px-3 py-2 rounded-lg bg-forest text-ivory text-xs font-semibold hover:bg-forest-light transition-colors"
          >
            ${t('common.whatsappEnquire')}
          </a>
        </div>
      </div>
    </article>
  `;
}

export function bindPropertyCardActions(root = document, openModalFn) {
  attachSpotlight(root, '.mp-spotlight');
  inViewReveal(root.querySelectorAll('.mp-property-card'), { staggerDelay: 0.05, y: 16 });
  root.querySelectorAll('[data-brochure-ref]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openModalFn({ mode: 'brochure', defaultRef: btn.getAttribute('data-brochure-ref') });
    });
  });
  root.querySelectorAll('[data-visit-ref]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openModalFn({ mode: 'site-visit', defaultRef: btn.getAttribute('data-visit-ref') });
    });
  });
}
