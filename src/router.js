import { normalizePath } from './utils/dom.js';
import { initScrollReveals, initSubtleParallax } from './utils/motion.js';

/**
 * Lightweight History API client-side router with lifecycle cleanup hooks,
 * page transition classes, scroll reveals, and subtle parallax.
 */
export class Router {
  constructor({ routes, notFound, mountNode, onRouteChange }) {
    this.routes = routes;
    this.notFound = notFound;
    this.mountNode = mountNode;
    this.onRouteChange = onRouteChange;
    this.activeCleanup = null;
    this.motionCleanup = null;
    this.currentPath = null;

    this._handlePopState = this._handlePopState.bind(this);
    this._handleLinkClick = this._handleLinkClick.bind(this);
  }

  start() {
    window.addEventListener('popstate', this._handlePopState);
    document.addEventListener('click', this._handleLinkClick);
    this.renderRoute(window.location.pathname);
  }

  destroy() {
    window.removeEventListener('popstate', this._handlePopState);
    document.removeEventListener('click', this._handleLinkClick);
    this._runCleanup();
  }

  navigate(to) {
    const targetPath = normalizePath(to);
    if (targetPath !== normalizePath(window.location.pathname)) {
      window.history.pushState(null, '', targetPath);
    }
    this.renderRoute(targetPath);
    if (
      typeof window !== 'undefined' &&
      typeof window.scrollTo === 'function' &&
      (typeof navigator === 'undefined' || !/jsdom/i.test(navigator.userAgent))
    ) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  _handlePopState() {
    this.renderRoute(window.location.pathname);
  }

  _handleLinkClick(event) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!anchor) {
      return;
    }

    if (anchor.target && anchor.target !== '_self') {
      return;
    }

    const href = anchor.getAttribute('href');
    if (
      !href ||
      href.startsWith('http://') ||
      href.startsWith('https://') ||
      href.startsWith('mailto:') ||
      href.startsWith('#')
    ) {
      return;
    }

    event.preventDefault();
    this.navigate(href);
  }

  _runCleanup() {
    if (typeof this.motionCleanup === 'function') {
      try {
        this.motionCleanup();
      } finally {
        this.motionCleanup = null;
      }
    }
    if (typeof this.activeCleanup === 'function') {
      try {
        this.activeCleanup();
      } finally {
        this.activeCleanup = null;
      }
    }
  }

  renderRoute(pathname) {
    this._runCleanup();

    const path = normalizePath(pathname);
    this.currentPath = path;

    const route = this.routes[path] ?? this.notFound;
    if (typeof document !== 'undefined') {
      document.title = `${route.title} — Fortis`;
    }

    this.mountNode.replaceChildren();
    const view = route.render({
      path,
      navigate: (to) => this.navigate(to)
    });

    view.element.classList.add('page-transition');
    this.mountNode.appendChild(view.element);

    const stopReveals = initScrollReveals(view.element);
    const stopParallax = initSubtleParallax(view.element);
    this.motionCleanup = () => {
      stopReveals();
      stopParallax();
    };
    this.activeCleanup = typeof view.cleanup === 'function' ? view.cleanup : null;

    if (typeof this.onRouteChange === 'function') {
      this.onRouteChange(path);
    }
  }
}
