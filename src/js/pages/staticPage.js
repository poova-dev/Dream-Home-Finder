import { initLayout } from '../components/layout.js';
import { fetchProjects, setDemoPreviewMode } from '../services/propertyService.js';
import { filterProperties } from '../data/properties.js';
import { renderPropertyCard, bindPropertyCardActions } from '../components/propertyCard.js';
import { renderEnquiryForm, openEnquiryModal } from '../components/enquiryModal.js';
import { subscribeLanguage, t } from '../i18n.js';

const pageType = document.body.dataset.page || 'about';
initLayout(pageType);

async function mountPageSpecific() {
  const formHost = document.getElementById('page-enquiry-host');
  if (formHost) {
    const mode = pageType === 'partnership' ? 'landowner' : 'buyer';
    renderEnquiryForm({ container: formHost, mode, source: `page:${pageType}` });
  }

  const contactHost = document.getElementById('contact-enquiry-host');
  if (contactHost) {
    let tab = 'buyer';
    renderEnquiryForm({ container: contactHost, mode: tab, source: 'contact' });
    document.querySelectorAll('[data-contact-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        tab = btn.getAttribute('data-contact-tab');
        document.querySelectorAll('[data-contact-tab]').forEach((b) => {
          const active = b.getAttribute('data-contact-tab') === tab;
          b.className = active
            ? 'px-4 py-2 rounded-lg text-xs font-semibold bg-navy text-ivory cursor-pointer'
            : 'px-4 py-2 rounded-lg text-xs font-semibold bg-white text-navy border border-navy/20 cursor-pointer';
        });
        renderEnquiryForm({ container: contactHost, mode: tab, source: 'contact' });
      });
    });
  }

  const listHost = document.getElementById('category-listings-grid');
  if (listHost) {
    const targetType = listHost.dataset.propertyType;
    const all = await fetchProjects({ includeDrafts: false });
    if (!all.length) {
      listHost.innerHTML = `
        <div class="col-span-full bg-white rounded-xl p-8 border border-navy/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div class="space-y-2 max-w-2xl">
            <h2 class="font-display text-xl font-bold text-navy">${t('common.liveEmptyTitle')}</h2>
            <p class="text-sm text-navy/75">${t('common.liveEmptyDesc')}</p>
          </div>
          <button id="cat-enter-demo" type="button" class="px-5 py-2.5 rounded-lg border border-gold-dark text-navy text-xs font-semibold hover:bg-gold/10 cursor-pointer shrink-0">${t('common.enterDemo')}</button>
        </div>
      `;
      document.getElementById('cat-enter-demo')?.addEventListener('click', () => setDemoPreviewMode(true));
      return;
    }

    const filtered = filterProperties(all, { type: targetType });
    listHost.innerHTML = filtered.map((p) => renderPropertyCard(p)).join('');
    bindPropertyCardActions(listHost, openEnquiryModal);
  }
}

subscribeLanguage(mountPageSpecific);
mountPageSpecific();
