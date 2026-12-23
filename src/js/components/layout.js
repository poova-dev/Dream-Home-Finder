import { getLang, setLang, applyTranslations, t, subscribeLanguage } from '../i18n.js';
import { CORRIDORS } from '../data/corridors.js';
import { buildWhatsAppUrl } from '../services/enquiryService.js';
import { isDemoPreviewMode, setDemoPreviewMode } from '../services/propertyService.js';
import { attachSlidingIndicator, inViewReveal } from '../utils/motionPrimitives.js';

export function initLayout(activeNav = '') {
  dismissPreloader();
  enforceDemoNoIndex();
  renderHeader(activeNav);
  renderFooter();
  renderFloatingActions();
  applyTranslations();
  initScrollReveal();

  subscribeLanguage(() => {
    renderHeader(activeNav);
    renderFooter();
    applyTranslations();
  });
}

function dismissPreloader() {
  const preloader = document.getElementById('dhf-preloader');
  if (!preloader) return;

  const hide = () => {
    if (preloader.dataset.dismissed === '1') return;
    preloader.dataset.dismissed = '1';
    preloader.classList.add('is-hidden');
    window.setTimeout(() => preloader.remove(), 600);
  };

  const minDelay = new Promise((resolve) => window.setTimeout(resolve, 550));
  const pageReady =
    document.readyState === 'complete'
      ? Promise.resolve()
      : new Promise((resolve) => window.addEventListener('load', resolve, { once: true }));

  Promise.all([minDelay, pageReady]).then(hide);
  // Safety fallback so preloader never blocks the page
  window.setTimeout(hide, 2200);
}

function enforceDemoNoIndex() {
  if (!isDemoPreviewMode()) return;
  let meta = document.querySelector('meta[name="robots"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute('name', 'robots');
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', 'noindex,nofollow');
}

function renderHeader(activeNav) {
  const host = document.getElementById('site-header');
  if (!host) return;
  const lang = getLang();
  const isDemo = isDemoPreviewMode();

  const navItems = [
    { key: 'home', href: '/index.html', label: t('nav.home') },
    { key: 'explore', href: '/explore.html', label: t('nav.explore') },
    { key: 'farmlands', href: '/farmlands.html', label: t('nav.farmlands') },
    { key: 'resale', href: '/resale.html', label: t('nav.resale') },
    { key: 'partnership', href: '/partnership.html', label: t('nav.partnership') },
    { key: 'gallery', href: '/gallery.html', label: t('nav.gallery') },
    { key: 'blog', href: '/blog.html', label: t('nav.blog') },
    { key: 'about', href: '/about.html', label: t('nav.about') },
    { key: 'contact', href: '/contact.html', label: t('nav.contact') },
  ];

  host.innerHTML = `
    <header class="sticky top-0 z-50 glass-nav text-ivory border-b border-gold/25 shadow-sm">
      <!-- Main Navigation -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 h-18 md:h-20 flex items-center justify-between gap-4">
        <!-- Left: Logo -->
        <a href="/index.html" class="flex items-center gap-2.5 group shrink-0" aria-label="Dream Home Finder Home">
          <img src="/assets/images/logo-sm.png" alt="Dream Home Finder Official Logo" width="74" height="60" class="h-12 sm:h-14 md:h-15 w-auto object-contain shrink-0 drop-shadow-sm transition-transform duration-200 group-hover:scale-[1.03]" />
          <div class="leading-tight">
            <span class="block font-display text-base sm:text-lg font-bold tracking-wide text-ivory group-hover:text-gold transition-colors whitespace-nowrap">
              ${t('brand.name')}
            </span>
          </div>
        </a>

        <!-- Center: Navigation Links (Desktop >= 1280px so Tamil & English never collide on 1024-1279px) -->
        <div class="hidden xl:flex flex-1 justify-center px-2">
          <nav id="desktop-primary-nav" class="flex items-center gap-0.5 text-[11.5px] 2xl:text-[13px] font-medium" aria-label="Primary Navigation">
            ${navItems
              .map(
                (item) => `
              <a href="${item.href}" data-nav-link ${activeNav === item.key ? 'data-nav-active="true"' : ''} class="relative z-10 px-1.5 2xl:px-2.5 py-1.5 rounded-full whitespace-nowrap transition-colors ${
                  activeNav === item.key
                    ? 'text-gold font-semibold'
                    : 'text-ivory/85 hover:text-gold'
                }">${item.label}</a>`
              )
              .join('')}
          </nav>
        </div>

        <!-- Right: Language Switcher + Book Visit + Mobile Menu -->
        <div class="flex items-center gap-2.5 shrink-0">
          <div class="inline-flex rounded-full border border-gold/40 bg-navy-dark/70 p-0.5 text-[11px] font-semibold" role="group" aria-label="Language Switcher">
            <button type="button" data-set-lang="en" class="px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
              lang === 'en' ? 'bg-gold text-navy' : 'text-ivory/80 hover:text-ivory'
            }">EN</button>
            <button type="button" data-set-lang="ta" class="px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
              lang === 'ta' ? 'bg-gold text-navy' : 'text-ivory/80 hover:text-ivory'
            }">தமிழ்</button>
          </div>

          <a
            href="/contact.html#enquiry"
            class="hidden sm:inline-flex items-center px-3.5 py-2 rounded-full bg-gold text-navy text-xs font-semibold hover:bg-gold-light transition-colors whitespace-nowrap shadow-xs"
          >
            ${t('nav.bookVisit')}
          </a>

          <button
            id="mobile-menu-btn"
            type="button"
            aria-label="Open Menu"
            aria-expanded="false"
            class="xl:hidden p-2 rounded-lg border border-ivory/20 text-ivory hover:border-gold hover:text-gold cursor-pointer"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
            </svg>
          </button>
        </div>
      </div>

      <!-- Mobile / Tablet Drawer -->
      <div id="mobile-menu-drawer" class="hidden xl:hidden bg-navy-dark border-t border-gold/20 px-4 py-4 space-y-1.5">
        ${navItems
          .map(
            (item) => `
          <a href="${item.href}" class="block px-3 py-2.5 rounded-lg text-sm font-medium ${
              activeNav === item.key ? 'bg-gold/15 text-gold' : 'text-ivory/90 hover:bg-ivory/5'
            }">${item.label}</a>`
          )
          .join('')}
        <div class="pt-3 border-t border-white/10 flex flex-wrap gap-2">
          <a href="tel:+916385633681" class="flex-1 text-center px-3 py-2.5 rounded-lg bg-forest text-ivory text-xs font-semibold">
            ${t('common.callNow')}
          </a>
        </div>
      </div>
    </header>
  `;

  const navContainer = document.getElementById('desktop-primary-nav');
  if (navContainer) {
    attachSlidingIndicator(navContainer, '[data-nav-link]', '[data-nav-active="true"]', 'mp-nav-indicator');
  }

  host.querySelectorAll('[data-set-lang]').forEach((btn) => {
    btn.addEventListener('click', () => setLang(btn.getAttribute('data-set-lang')));
  });

  document.getElementById('exit-demo-btn')?.addEventListener('click', () => {
    setDemoPreviewMode(false);
  });

  const menuBtn = document.getElementById('mobile-menu-btn');
  const drawer = document.getElementById('mobile-menu-drawer');
  menuBtn?.addEventListener('click', () => {
    const isHidden = drawer.classList.toggle('hidden');
    menuBtn.setAttribute('aria-expanded', String(!isHidden));
  });
}

function renderFooter() {
  const host = document.getElementById('site-footer');
  if (!host) return;
  const lang = getLang();

  host.innerHTML = `
    <footer class="bg-navy text-ivory border-t border-gold/25 pt-16 pb-24 md:pb-12">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div class="space-y-4">
          <div class="flex items-center gap-3.5">
            <img src="/assets/images/logo-sm.png" alt="Dream Home Finder Official Logo" width="64" height="52" class="h-13 w-auto object-contain shrink-0" />
            <div>
              <h3 class="font-display text-lg font-bold text-ivory">${t('brand.name')}</h3>
              <p class="text-xs text-gold">${t('brand.tagline')}</p>
            </div>
          </div>
          <p class="text-sm text-ivory/75 leading-relaxed">${t('footer.aboutText')}</p>
          <p class="text-xs text-gold/90 font-medium">${t('brand.established')}</p>
        </div>

        <div>
          <h4 class="font-display text-base font-semibold text-gold mb-4">${t('footer.quickLinks')}</h4>
          <ul class="space-y-2.5 text-sm text-ivory/80">
            <li><a href="/explore.html" class="hover:text-gold transition-colors">${t('nav.explore')}</a></li>
            <li><a href="/farmlands.html" class="hover:text-gold transition-colors">${t('nav.farmlands')}</a></li>
            <li><a href="/resale.html" class="hover:text-gold transition-colors">${t('nav.resale')}</a></li>
            <li><a href="/partnership.html" class="hover:text-gold transition-colors">${t('nav.partnership')}</a></li>
            <li><a href="/gallery.html" class="hover:text-gold transition-colors">${t('nav.gallery')}</a></li>
            <li><a href="/blog.html" class="hover:text-gold transition-colors">${t('nav.blog')}</a></li>
            <li><a href="/about.html" class="hover:text-gold transition-colors">${t('nav.about')}</a></li>
            <li><a href="/contact.html" class="hover:text-gold transition-colors">${t('nav.contact')}</a></li>
          </ul>
        </div>

        <div>
          <h4 class="font-display text-base font-semibold text-gold mb-4">${t('footer.corridorsHeading')}</h4>
          <ul class="space-y-2.5 text-sm text-ivory/80">
            ${CORRIDORS.slice(0, 5)
              .map(
                (c) => `
              <li>
                <a href="/corridor.html?corridor=${c.slug}" class="hover:text-gold transition-colors flex items-center gap-1.5">
                  ${c.isPriority ? '<span class="w-1.5 h-1.5 rounded-full bg-gold"></span>' : ''}
                  ${c.name[lang]}
                </a>
              </li>`
              )
              .join('')}
          </ul>
        </div>

        <div class="space-y-4">
          <h4 class="font-display text-base font-semibold text-gold mb-4">${t('footer.legalHeading')}</h4>
          <div class="text-sm text-ivory/85 space-y-2">
            <p><strong>${t('brand.founderName')}</strong> <span class="text-xs text-ivory/65">(${t('brand.founderCredentials')})</span></p>
            <p>
              <a href="tel:+916385633681" class="text-gold hover:underline font-semibold">
                ${t('brand.phoneDisplay')}
              </a>
            </p>
            <p>${t('brand.address')}</p>
            <p class="text-xs text-ivory/65">${t('brand.branches')}</p>
          </div>
          <ul class="space-y-2 text-sm text-ivory/75 pt-2">
            <li><a href="/privacy.html" class="hover:text-gold transition-colors">${t('footer.privacyTerms')}</a></li>
            <li><a href="/legal.html" class="hover:text-gold transition-colors">Legal Disclosure</a></li>
          </ul>
        </div>
      </div>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 mt-12 pt-8 border-t border-ivory/10 text-xs text-ivory/65 space-y-3">
        <p>${t('footer.disclosure')}</p>
        <p>${t('footer.copyright')}</p>
      </div>
    </footer>
  `;
}

function renderFloatingActions() {
  if (document.getElementById('floating-call-btn')) return;
  const waHref = buildWhatsAppUrl(
    'Hello Dream Home Finder, I would like guidance on Trichy property corridors.'
  );

  // Left-side Call icon button (logo only, no phone number text)
  const callBtn = document.createElement('a');
  callBtn.id = 'floating-call-btn';
  callBtn.href = 'tel:+916385633681';
  callBtn.setAttribute('aria-label', 'Call Dream Home Finder');
  callBtn.className =
    'fixed bottom-5 left-5 z-40 w-12 h-12 rounded-full bg-navy text-gold border-2 border-gold/70 shadow-lg hover:bg-navy-light hover:scale-105 transition-all flex items-center justify-center';
  callBtn.innerHTML = `
    <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
    </svg>
  `;

  // Right-side WhatsApp icon button (official WhatsApp logo only, no text)
  const waBtn = document.createElement('a');
  waBtn.id = 'floating-whatsapp-btn';
  waBtn.href = waHref;
  waBtn.target = '_blank';
  waBtn.rel = 'noopener noreferrer';
  waBtn.setAttribute('aria-label', 'WhatsApp Dream Home Finder');
  waBtn.className =
    'fixed bottom-5 right-5 z-40 w-12 h-12 rounded-full bg-[#25D366] text-white border-2 border-white/90 shadow-lg hover:bg-[#1EBE5D] hover:scale-105 transition-all flex items-center justify-center';
  waBtn.innerHTML = `
    <svg class="w-6 h-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.172.109-1.891-.125-.438-.141-1-.328-1.719-.641-3.016-1.313-4.984-4.359-5.141-4.563-.156-.203-1.234-1.641-1.234-3.125s.781-2.219 1.063-2.516c.281-.297.609-.375.813-.375.203 0 .406.016.578.016.188 0 .438-.078.688.531.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.094.203-.141.328-.297.5-.156.172-.328.391-.469.516-.156.156-.313.328-.141.641.172.313.781 1.297 1.672 2.094 1.156 1.031 2.125 1.359 2.438 1.516.313.156.484.125.672-.078.188-.203.781-.906.984-1.219.203-.313.406-.266.688-.156.281.109 1.797.844 2.109 1 .313.156.516.234.594.359.078.125.078.734-.172 1.438z"/>
    </svg>
  `;

  document.body.appendChild(callBtn);
  document.body.appendChild(waBtn);
}

export function initScrollReveal() {
  inViewReveal('.reveal-on-scroll', { staggerDelay: 0.06, y: 18 });
}
