/**
 * Lightweight, reduced-motion-safe motion controller for scroll-triggered reveals
 * and subtle pointer/scroll parallax on hero visuals.
 */

function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * Attaches IntersectionObserver reveal transitions to `[data-reveal]` elements inside `root`.
 * Falls back immediately to visible when IntersectionObserver is unavailable or reduced motion is requested.
 *
 * @param {HTMLElement} root
 * @returns {() => void}
 */
export function initScrollReveals(root) {
  const nodes = [...root.querySelectorAll('[data-reveal]')];
  if (nodes.length === 0) {
    return () => {};
  }

  if (
    prefersReducedMotion() ||
    typeof IntersectionObserver !== 'function'
  ) {
    for (const node of nodes) {
      node.dataset.revealed = 'true';
    }
    return () => {};
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.dataset.revealed = 'true';
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
  );

  for (const node of nodes) {
    const rect = typeof node.getBoundingClientRect === 'function' ? node.getBoundingClientRect() : null;
    if (rect && rect.top >= 0 && rect.top < (window.innerHeight || 900)) {
      node.dataset.revealed = 'true';
    } else {
      observer.observe(node);
    }
  }

  return () => observer.disconnect();
}

/**
 * Attaches subtle, GPU-composited scroll parallax to `[data-parallax]` layers.
 * Automatically disabled when `prefers-reduced-motion: reduce` is active.
 *
 * @param {HTMLElement} root
 * @returns {() => void}
 */
export function initSubtleParallax(root) {
  if (prefersReducedMotion() || typeof window === 'undefined') {
    return () => {};
  }

  const targets = [...root.querySelectorAll('[data-parallax]')];
  if (targets.length === 0) {
    return () => {};
  }

  let rafId = 0;

  const update = () => {
    rafId = 0;
    const scrollY = window.scrollY || 0;
    for (const target of targets) {
      const speed = Number(target.dataset.parallax) || 0.06;
      const offset = Math.max(-24, Math.min(24, scrollY * speed));
      target.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    }
  };

  const onScroll = () => {
    if (!rafId) {
      rafId = window.requestAnimationFrame(update);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  return () => {
    window.removeEventListener('scroll', onScroll);
    if (rafId) {
      window.cancelAnimationFrame(rafId);
    }
  };
}
