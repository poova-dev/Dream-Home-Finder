import { getLang, t } from '../i18n.js';
import { CORRIDORS } from '../data/corridors.js';
import { submitEnquiry } from '../services/enquiryService.js';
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
  const isBrochure = mode === 'brochure';
  const isVisit = mode === 'site-visit';

  const idPrefix = `dhf-f${uid}`;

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

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label for="${idPrefix}-email" class="block text-xs font-semibold text-navy mb-1.5">${t('forms.email')}</label>
          <input id="${idPrefix}-email" type="email" name="email" autocomplete="email"
            class="w-full px-3.5 py-2.5 rounded-lg border border-navy/20 bg-ivory/40 text-sm focus:border-gold focus:bg-white transition-colors" />
        </div>
        <div>
          <label for="${idPrefix}-corridor" class="block text-xs font-semibold text-navy mb-1.5">${t('forms.preferredCorridor')}</label>
          <select id="${idPrefix}-corridor" name="preferredCorridor"
            class="w-full px-3.5 py-2.5 rounded-lg border border-navy/20 bg-ivory/40 text-sm focus:border-gold focus:bg-white transition-colors">
            <option value="">${t('common.allCorridors')}</option>
            ${CORRIDORS.map(
              (c) =>
                `<option value="${c.id}" ${c.id === defaultCorridor ? 'selected' : ''}>${c.name[lang]}</option>`
            ).join('')}
          </select>
        </div>
      </div>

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
          : `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label for="${idPrefix}-budget" class="block text-xs font-semibold text-navy mb-1.5">${t('forms.budget')}</label>
            <select id="${idPrefix}-budget" name="budget"
              class="w-full px-3.5 py-2.5 rounded-lg border border-navy/20 bg-ivory/40 text-sm">
              <option value="">${t('common.anyBudget')}</option>
              <option value="Under ₹15 Lakhs">${t('forms.budgetUnder15')}</option>
              <option value="₹15L – ₹30 Lakhs">${t('forms.budget15to30')}</option>
              <option value="₹30L – ₹60 Lakhs">${t('forms.budget30to60')}</option>
              <option value="₹60 Lakhs+">${t('forms.budget60plus')}</option>
            </select>
          </div>
          <div>
            <label for="${idPrefix}-ref" class="block text-xs font-semibold text-navy mb-1.5">${t('forms.projectRef')}</label>
            <input id="${idPrefix}-ref" type="text" name="projectRef" value="${defaultRef}" placeholder="e.g. DHF-CHN-001"
              class="w-full px-3.5 py-2.5 rounded-lg border border-navy/20 bg-ivory/40 text-sm" />
          </div>
        </div>
      `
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

      <div>
        <label for="${idPrefix}-msg" class="block text-xs font-semibold text-navy mb-1.5">${t('forms.message')}</label>
        <textarea id="${idPrefix}-msg" name="message" rows="3"
          class="w-full px-3.5 py-2.5 rounded-lg border border-navy/20 bg-ivory/40 text-sm focus:border-gold focus:bg-white transition-colors"></textarea>
      </div>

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
            ? 'எங்கள் திருச்சி ஆலோசனைக் குழு விரைவில் உங்களைத் தொடர்பு கொள்ளும்.'
            : 'Our Trichy advisory desk will contact you shortly.'
        }
      `;
      feedback.className =
        'form-feedback p-3 rounded-lg text-xs bg-emerald-50 text-emerald-900 border border-emerald-200';
      form.reset();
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
