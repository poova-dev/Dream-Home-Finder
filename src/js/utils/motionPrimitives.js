import { animate, inView, stagger } from 'motion';

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];
const SPRING_SOFT = { type: 'spring', stiffness: 320, damping: 28 };

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Motion-Primitives inspired TextEffect (word-by-word blur + slide reveal).
 */
export function textEffect(el, { staggerDelay = 0.045, delay = 0, y = 12 } = {}) {
  if (!el || prefersReducedMotion()) return;
  const raw = el.textContent?.trim();
  if (!raw) return;

  // Avoid re-splitting if already animated with the exact same text
  if (el.dataset.mpTextOriginal === raw) return;
  el.dataset.mpTextOriginal = raw;
  el.setAttribute('aria-label', raw);

  const words = raw.split(/\s+/);
  el.innerHTML = words
    .map(
      (word) =>
        `<span class="inline-block will-change-transform" aria-hidden="true" style="opacity:0;transform:translateY(${y}px);filter:blur(6px)">${word}</span>`
    )
    .join(' ');

  const spans = el.querySelectorAll('span');
  animate(
    spans,
    {
      opacity: [0, 1],
      y: [y, 0],
      filter: ['blur(6px)', 'blur(0px)'],
    },
    {
      duration: 0.55,
      delay: stagger(staggerDelay, { startDelay: delay }),
      ease: EASE_OUT_EXPO,
    }
  );
}

/**
 * Scroll-triggered TextEffect for section headings across the page.
 */
export function inViewTextEffect(selector = '.mp-text-reveal', opts = {}) {
  const els = Array.from(document.querySelectorAll(selector));
  if (!els.length || prefersReducedMotion()) return;
  els.forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95 && rect.bottom > 0) {
      textEffect(el, opts);
      return;
    }
    inView(
      el,
      () => {
        textEffect(el, opts);
      },
      { amount: 'some' }
    );
  });
}

/**
 * Motion-Primitives inspired InView reveal with guaranteed visibility fallback.
 */
export function inViewReveal(targets, { staggerDelay = 0.06, y = 18 } = {}) {
  const els =
    typeof targets === 'string'
      ? Array.from(document.querySelectorAll(targets))
      : Array.from(targets || []);

  if (!els.length) return;
  if (prefersReducedMotion()) {
    els.forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    return;
  }

  els.forEach((el, idx) => {
    if (el.dataset.mpRevealed === '1') return;
    const rect = el.getBoundingClientRect();
    const alreadyVisible = rect.top < window.innerHeight * 0.95 && rect.bottom > 0;

    if (alreadyVisible) {
      el.dataset.mpRevealed = '1';
      animate(
        el,
        { opacity: [0, 1], y: [y, 0] },
        { duration: 0.55, delay: Math.min(idx * staggerDelay, 0.3), ease: EASE_OUT_EXPO }
      );
      return;
    }

    // Keep below-the-fold elements visible (never trap content at opacity: 0)
    // while gliding them into place as they enter the viewport.
    inView(
      el,
      () => {
        if (el.dataset.mpRevealed === '1') return;
        el.dataset.mpRevealed = '1';
        animate(
          el,
          { y: [y, 0], scale: [0.985, 1] },
          { duration: 0.5, delay: Math.min((idx % 4) * staggerDelay, 0.24), ease: EASE_OUT_EXPO }
        );
      },
      { amount: 'some' }
    );
  });
}

/**
 * Motion-Primitives inspired Spotlight: tracks cursor over cards for a subtle gold glow.
 */
export function attachSpotlight(container, itemSelector = '.mp-spotlight') {
  if (!container || prefersReducedMotion()) return;
  const items = container.querySelectorAll(itemSelector);
  items.forEach((item) => {
    if (item.dataset.mpSpotlightBound === '1') return;
    item.dataset.mpSpotlightBound = '1';
    item.addEventListener('pointermove', (e) => {
      const rect = item.getBoundingClientRect();
      item.style.setProperty('--spotlight-x', `${e.clientX - rect.left}px`);
      item.style.setProperty('--spotlight-y', `${e.clientY - rect.top}px`);
    });
  });
}

/**
 * Motion-Primitives inspired AnimatedBackground: sliding indicator behind nav/tab items.
 */
export function attachSlidingIndicator(container, itemSelector, activeSelector, indicatorClass = 'mp-nav-indicator') {
  if (!container) return;
  const items = Array.from(container.querySelectorAll(itemSelector));
  if (!items.length) return;

  container.style.position = 'relative';
  let indicator = container.querySelector(`.${indicatorClass}`);
  if (!indicator) {
    indicator = document.createElement('span');
    indicator.className = `${indicatorClass} pointer-events-none absolute rounded-full`;
    indicator.setAttribute('aria-hidden', 'true');
    container.prepend(indicator);
  }

  const moveTo = (el, immediate = false) => {
    if (!el) {
      indicator.style.opacity = '0';
      return;
    }
    const cRect = container.getBoundingClientRect();
    const eRect = el.getBoundingClientRect();
    const left = eRect.left - cRect.left;
    const top = eRect.top - cRect.top;

    if (immediate || prefersReducedMotion()) {
      indicator.style.opacity = '1';
      indicator.style.width = `${eRect.width}px`;
      indicator.style.height = `${eRect.height}px`;
      indicator.style.transform = `translate(${left}px, ${top}px)`;
      return;
    }

    animate(
      indicator,
      {
        opacity: 1,
        width: `${eRect.width}px`,
        height: `${eRect.height}px`,
        x: left,
        y: top,
      },
      SPRING_SOFT
    );
  };

  const activeEl = container.querySelector(activeSelector);
  requestAnimationFrame(() => moveTo(activeEl, true));

  items.forEach((item) => {
    item.addEventListener('mouseenter', () => moveTo(item));
  });
  container.addEventListener('mouseleave', () => {
    moveTo(container.querySelector(activeSelector));
  });
}

/**
 * Motion-Primitives inspired AnimatedNumber on scroll into view.
 */
export function animateNumber(el, target, { duration = 0.8, pad = 2 } = {}) {
  if (!el) return;
  if (prefersReducedMotion()) {
    el.textContent = String(target).padStart(pad, '0');
    return;
  }
  inView(
    el,
    () => {
      if (el.dataset.mpCounted === '1') return;
      el.dataset.mpCounted = '1';
      animate(0, target, {
        duration,
        ease: EASE_OUT_EXPO,
        onUpdate: (latest) => {
          el.textContent = String(Math.round(latest)).padStart(pad, '0');
        },
      });
    },
    { amount: 'some' }
  );
}

/**
 * Motion-Primitives inspired Dialog open/close spring animation.
 */
export function animateDialogOpen(backdrop, panel) {
  if (!backdrop || !panel || prefersReducedMotion()) return;
  animate(backdrop, { opacity: [0, 1] }, { duration: 0.2, ease: 'easeOut' });
  animate(
    panel,
    { opacity: [0, 1], scale: [0.95, 1], y: [10, 0] },
    { duration: 0.28, ease: EASE_OUT_EXPO }
  );
}

export function animateDialogClose(backdrop, panel, onDone) {
  if (!backdrop || !panel || prefersReducedMotion()) {
    onDone?.();
    return;
  }
  Promise.all([
    animate(backdrop, { opacity: [1, 0] }, { duration: 0.16, ease: 'easeIn' }).finished,
    animate(panel, { opacity: [1, 0], scale: [1, 0.96], y: [0, 6] }, { duration: 0.16, ease: 'easeIn' }).finished,
  ]).finally(() => onDone?.());
}
