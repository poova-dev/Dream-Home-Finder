import { getLang, t } from '../i18n.js';
import { submitEnquiry } from '../services/enquiryService.js';
import { getFormConfigSync, fetchFormConfig } from '../services/formConfigService.js';
import { animateDialogOpen, animateDialogClose } from '../utils/motionPrimitives.js';

let formUidCounter = 0;

export function renderEnquiryForm({
  container,
  mode = 'buyer',
  defaultRef = '',
  defaultCorridor = '',
  source = '',
  onSuccess = null,
}) {
  if (!container) return;
  const lang = getLang();
  const uid = ++formUidCounter;
  const isOwner = mode === 'landowner';
  const isVisit = mode === 'site-visit';
  const idPrefix = `dhf-f${uid}`;

  const config = getFormConfigSync();
  const f = config.fields;
  const enabledDistricts = (config.districts || []).filter((d) => d.enabled !== false);

  // If a corridor was pre-selected (e.g. from property/corridor page), default district to Trichy
  const initialDistrictId =
    defaultCorridor && enabledDistricts.some((d) => d.id === 'trichy') ? 'trichy' : '';

  container.innerHTML = `
    <form class="dhf-enquiry-form space-y-4" novalidate>
      <!-- Honeypot for bot protection -->
      <div class="hidden" aria-hidden="true">
        <label for="${idPrefix}-website">Website</label>
        <input id="${idPrefix}-website" type="text" name="website_url" tabindex="-1" autocomplete="off" />
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label for="${idPrefix}-name" class="block text-xs font-semibold text-navy mb-1.5">${t('forms.fullName')} *</label>
          <input id="${idPrefix}-name" type="text" name="fullName" required autocomplete="name"
            class="w-full px-3.5 py-2.5 rounded-lg border border-navy/20 bg-ivory/40 text-sm focus:border-gold focus:bg-white transition-colors" />
        </div>
        <div>
          <label for="${idPrefix}-phone" class="block text-xs font-semibold text-navy mb-1.5">${t('forms.phone')} *</label>
          <input id="${idPrefix}-phone" type="tel" name="phone" required autocomplete="tel" placeholder="+91 ..."
            class="w-full px-3.5 py-2.5 rounded-lg border border-navy/20 bg-ivory/40 text-sm focus:border-gold focus:bg-white transition-colors" />
        </div>
      </div>

      ${
        f.showEmail || f.showDistrict
          ? `
        <div class="grid grid-cols-1 ${f.showEmail && f.showDistrict ? 'sm:grid-cols-2' : ''} gap-4">
          ${
            f.showEmail
              ? `<div>
                  <label for="${idPrefix}-email" class="block text-xs font-semibold text-navy mb-1.5">${t('forms.email')}</label>
                  <input id="${idPrefix}-email" type="email" name="email" autocomplete="email"
                    class="w-full px-3.5 py-2.5 rounded-lg border border-navy/20 bg-ivory/40 text-sm focus:border-gold focus:bg-white transition-colors" />
                </div>`
              : ''
          }
          ${
            f.showDistrict
              ? `<div>
                  <label for="${idPrefix}-district" class="block text-xs font-semibold text-navy mb-1.5">
                    ${lang === 'ta' ? 'மாவட்டம்' : 'District'}
                  </label>
                  <select id="${idPrefix}-district" name="district"
                    class="w-full px-3.5 py-2.5 rounded-lg border border-navy/20 bg-ivory/40 text-sm focus:border-gold focus:bg-white transition-colors">
                    <option value="">${lang === 'ta' ? 'மாவட்டத்தைத் தேர்ந்தெடுக்கவும்' : 'Select District'}</option>
                    ${enabledDistricts
                      .map(
                        (d) =>
                          `<option value="${d.id}" ${d.id === initialDistrictId ? 'selected' : ''}>${lang === 'ta' && d.nameTa ? d.nameTa : d.nameEn}</option>`
                      )
                      .join('')}
                  </select>
                </div>`
              : ''
          }
        </div>`
          : ''
      }

      <!-- Dynamic Minimum Budget Badge (Appears once a District is selected) -->
      <div id="${idPrefix}-min-budget-banner" class="hidden rounded-lg bg-ivory border border-gold/40 px-3.5 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
        <span class="font-semibold text-navy">${lang === 'ta' ? 'குறைந்தபட்ச பட்ஜெட்:' : 'Minimum Budget:'}</span>
        <span id="${idPrefix}-min-budget-value" class="font-bold text-forest"></span>
      </div>

      <!-- Dynamic Corridor / Filter Slot (Reveals after District selection if district has options) -->
      ${
        f.showCorridor
          ? `<div id="${idPrefix}-corridor-wrap" class="hidden">
              <label for="${idPrefix}-corridor" class="block text-xs font-semibold text-navy mb-1.5">
                ${lang === 'ta' ? 'வழித்தடம் / பகுதி விருப்பம்' : 'Corridor / Area Filter'}
              </label>
              <select id="${idPrefix}-corridor" name="preferredCorridor"
                class="w-full px-3.5 py-2.5 rounded-lg border border-navy/20 bg-ivory/40 text-sm focus:border-gold focus:bg-white transition-colors">
              </select>
            </div>`
          : ''
      }

      ${
        isOwner
          ? `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label for="${idPrefix}-landloc" class="block text-xs font-semibold text-navy mb-1.5">${t('forms.landLocation')}</label>
            <input id="${idPrefix}-landloc" type="text" name="landLocation"
              class="w-full px-3.5 py-2.5 rounded-lg border border-navy/20 bg-ivory/40 text-sm" />
          </div>
          <div>
            <label for="${idPrefix}-landext" class="block text-xs font-semibold text-navy mb-1.5">${t('forms.landExtent')}</label>
            <input id="${idPrefix}-landext" type="text" name="landExtent"
              class="w-full px-3.5 py-2.5 rounded-lg border border-navy/20 bg-ivory/40 text-sm" />
          </div>
        </div>
        <div>
          <label for="${idPrefix}-landtype" class="block text-xs font-semibold text-navy mb-1.5">${t('forms.landType')}</label>
          <input id="${idPrefix}-landtype" type="text" name="landType"
            class="w-full px-3.5 py-2.5 rounded-lg border border-navy/20 bg-ivory/40 text-sm" />
        </div>
      `
          : f.showBudget || f.showProjectRef
            ? `
        <div class="grid grid-cols-1 ${f.showBudget && f.showProjectRef ? 'sm:grid-cols-2' : ''} gap-4">
          ${
            f.showBudget
              ? `<div>
                  <label for="${idPrefix}-budget" class="block text-xs font-semibold text-navy mb-1.5">${t('forms.budget')}</label>
                  <select id="${idPrefix}-budget" name="budget"
                    class="w-full px-3.5 py-2.5 rounded-lg border border-navy/20 bg-ivory/40 text-sm">
                    <option value="">${t('common.anyBudget')}</option>
                    <option value="₹5L – ₹10L">${t('forms.budgetUnder15')}</option>
                    <option value="₹10L – ₹25L">${t('forms.budget15to30')}</option>
                    <option value="₹25L – ₹50L">${t('forms.budget30to60')}</option>
                    <option value="More than ₹50L">${t('forms.budget60plus')}</option>
                  </select>
                </div>`
              : ''
          }
          ${
            f.showProjectRef
              ? `<div>
                  <label for="${idPrefix}-ref" class="block text-xs font-semibold text-navy mb-1.5">${t('forms.projectRef')}</label>
                  <input id="${idPrefix}-ref" type="text" name="projectRef" value="${defaultRef}" placeholder="e.g. DHF-CHN-001"
                    class="w-full px-3.5 py-2.5 rounded-lg border border-navy/20 bg-ivory/40 text-sm" />
                </div>`
              : ''
          }
        </div>`
            : ''
      }

      ${
        isVisit
          ? `<div>
              <label for="${idPrefix}-visit" class="block text-xs font-semibold text-navy mb-1.5">${t('forms.visitDate')}</label>
              <input id="${idPrefix}-visit" type="date" name="visitDate"
                class="w-full px-3.5 py-2.5 rounded-lg border border-navy/20 bg-ivory/40 text-sm" />
            </div>`
          : ''
      }

      ${
        f.showMessage
          ? `<div>
              <label for="${idPrefix}-msg" class="block text-xs font-semibold text-navy mb-1.5">${t('forms.message')}</label>
              <textarea id="${idPrefix}-msg" name="message" rows="3"
                class="w-full px-3.5 py-2.5 rounded-lg border border-navy/20 bg-ivory/40 text-sm focus:border-gold focus:bg-white transition-colors"></textarea>
            </div>`
          : ''
      }

      <label for="${idPrefix}-consent" class="flex items-start gap-2.5 text-xs text-navy/80 cursor-pointer">
        <input id="${idPrefix}-consent" type="checkbox" name="consent" required class="mt-0.5 rounded border-navy/30 text-forest focus:ring-gold" />
        <span>${t('forms.consent')}</span>
      </label>

      <div class="form-feedback hidden p-3 rounded-lg text-xs" role="alert" aria-live="polite"></div>

      <button type="submit"
        class="w-full py-3.5 px-6 rounded-lg bg-navy text-ivory font-semibold text-sm hover:bg-navy-light transition-colors cursor-pointer">
        ${t('common.submit')}
      </button>
    </form>
  `;

  const form = container.querySelector('.dhf-enquiry-form');
  const feedback = container.querySelector('.form-feedback');
  const submitBtn = form.querySelector('button[type="submit"]');
  const districtSel = document.getElementById(`${idPrefix}-district`);
  const corridorWrap = document.getElementById(`${idPrefix}-corridor-wrap`);
  const corridorSel = document.getElementById(`${idPrefix}-corridor`);
  const budgetSel = document.getElementById(`${idPrefix}-budget`);
  const minBanner = document.getElementById(`${idPrefix}-min-budget-banner`);
  const minVal = document.getElementById(`${idPrefix}-min-budget-value`);

  function applyDistrictSelection(districtId) {
    const district = enabledDistricts.find((d) => d.id === districtId);

    if (!district) {
      minBanner?.classList.add('hidden');
      corridorWrap?.classList.add('hidden');
      if (corridorSel) corridorSel.innerHTML = '';
      return;
    }

    // Show minimum budget banner immediately on district selection
    if (minBanner && minVal) {
      minVal.textContent = district.minBudgetLabel || (lang === 'ta' ? 'விவரங்களுக்குத் தொடர்பு கொள்ளவும்' : 'Contact for current starting budget');
      minBanner.classList.remove('hidden');
    }

    // Show dynamic corridor/area options only when district has options configured
    const corridors = Array.isArray(district.corridors) ? district.corridors.filter(Boolean) : [];
    if (corridorWrap && corridorSel) {
      if (corridors.length) {
        corridorSel.innerHTML = [
          `<option value="">${lang === 'ta' ? 'அனைத்து விருப்பங்கள்' : `All ${district.nameEn.split(' ')[0]} Options`}</option>`,
          ...corridors.map((c) => {
            const isMatch = defaultCorridor && c.toLowerCase().includes(defaultCorridor.replace('trichy-', ''));
            return `<option value="${c}" ${isMatch ? 'selected' : ''}>${c}</option>`;
          }),
        ].join('');
        corridorWrap.classList.remove('hidden');
      } else {
        corridorSel.innerHTML = '';
        corridorWrap.classList.add('hidden');
      }
    }

    // Tailor budget dropdown options per district if configured
    const budgets = Array.isArray(district.budgetOptions) ? district.budgetOptions.filter(Boolean) : [];
    if (budgetSel && budgets.length) {
      budgetSel.innerHTML = [
        `<option value="">${t('common.anyBudget')}</option>`,
        ...budgets.map((b) => `<option value="${b}">${b}</option>`),
      ].join('');
    }
  }

  districtSel?.addEventListener('change', () => {
    applyDistrictSelection(districtSel.value);
  });

  if (initialDistrictId) {
    applyDistrictSelection(initialDistrictId);
  }

  // Warm Firestore config cache in background without blocking initial render
  fetchFormConfig().catch(() => {});

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    feedback.classList.add('hidden');
    const fd = new FormData(form);
    const fullName = fd.get('fullName')?.toString().trim() || '';
    const phone = fd.get('phone')?.toString().trim() || '';
    const consent = form.querySelector('input[name="consent"]').checked;
    const honeypot = fd.get('website_url')?.toString() || '';

    if (!fullName || phone.replace(/[^\d]/g, '').length < 8 || !consent) {
      feedback.textContent = t('forms.validationError');
      feedback.className = 'form-feedback p-3 rounded-lg text-xs bg-red-50 text-red-800 border border-red-200';
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = t('common.submitting');

    try {
      const res = await submitEnquiry({
        type: mode,
        fullName,
        phone,
        email: fd.get('email')?.toString() || '',
        district: fd.get('district')?.toString() || '',
        preferredCorridor: fd.get('preferredCorridor')?.toString() || '',
        budget: fd.get('budget')?.toString() || '',
        projectRef: fd.get('projectRef')?.toString() || defaultRef,
        visitDate: fd.get('visitDate')?.toString() || '',
        landLocation: fd.get('landLocation')?.toString() || '',
        landExtent: fd.get('landExtent')?.toString() || '',
        landType: fd.get('landType')?.toString() || '',
        message: fd.get('message')?.toString() || '',
        enquirySource: source || window.location.pathname,
        honeypot,
        consent,
      });

      feedback.innerHTML = `
        <strong>${t('common.successTitle')} (${res.id})</strong> —
        ${
          lang === 'ta'
            ? 'எங்கள் ஆலோசனைக் குழு விரைவில் உங்களைத் தொடர்பு கொள்ளும்.'
            : 'Our advisory desk will contact you shortly.'
        }
      `;
      feedback.className =
        'form-feedback p-3 rounded-lg text-xs bg-emerald-50 text-emerald-900 border border-emerald-200';
      form.reset();
      applyDistrictSelection('');
      if (onSuccess) onSuccess(res);
    } catch (err) {
      feedback.textContent =
        err.code === 'RATE_LIMITED'
          ? t('forms.rateLimitError')
          : err.code === 'VALIDATION_ERROR'
            ? t('forms.validationError')
            : err.message;
      feedback.className = 'form-feedback p-3 rounded-lg text-xs bg-red-50 text-red-800 border border-red-200';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = t('common.submit');
    }
  });
}

export function openEnquiryModal({ mode = 'brochure', defaultRef = '', defaultCorridor = '' } = {}) {
  let modal = document.getElementById('dhf-global-modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'dhf-global-modal';
    modal.className =
      'fixed inset-0 z-50 hidden items-center justify-center bg-navy-dark/70 backdrop-blur-sm p-4';
    modal.innerHTML = `
      <div class="dhf-modal-panel bg-white rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-gold/30 relative">
        <button id="dhf-modal-close" type="button" aria-label="Close"
          class="absolute top-4 right-4 w-8 h-8 rounded-full bg-ivory text-navy hover:bg-gold/20 flex items-center justify-center cursor-pointer">✕</button>
        <h3 id="dhf-modal-title" class="font-display text-xl font-bold text-navy mb-4 pr-8"></h3>
        <div id="dhf-modal-body"></div>
      </div>
    `;
    document.body.appendChild(modal);
    const closeModal = () => {
      const panel = modal.querySelector('.dhf-modal-panel');
      animateDialogClose(modal, panel, () => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
      });
    };
    modal.querySelector('#dhf-modal-close').addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }

  const titleEl = modal.querySelector('#dhf-modal-title');
  titleEl.textContent =
    mode === 'brochure'
      ? `${t('forms.brochureTitle')} ${defaultRef ? `(${defaultRef})` : ''}`
      : mode === 'site-visit'
        ? `${t('common.bookSiteVisit')} ${defaultRef ? `(${defaultRef})` : ''}`
        : t('forms.buyerTab');

  renderEnquiryForm({
    container: modal.querySelector('#dhf-modal-body'),
    mode,
    defaultRef,
    defaultCorridor,
    source: `modal:${mode}:${defaultRef}`,
  });

  modal.classList.remove('hidden');
  modal.classList.add('flex');
  animateDialogOpen(modal, modal.querySelector('.dhf-modal-panel'));
}
