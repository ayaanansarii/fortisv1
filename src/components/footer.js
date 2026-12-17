import { ROUTES } from '../config/constants.js';
import { createElement } from '../utils/dom.js';

const FOOTER_LINKS = [
  { label: 'Resources', path: ROUTES.RESOURCES },
  { label: 'Privacy Policy', path: ROUTES.PRIVACY },
  { label: 'Terms', path: ROUTES.TERMS },
  { label: 'Security Disclosure', path: ROUTES.SECURITY_DISCLOSURE }
];

/**
 * Minimal footer housing secondary routes and optional privacy preferences trigger.
 * Contact Us links are intentionally removed.
 *
 * @param {{ showPrivacyPreferences?: boolean, onOpenPrivacyPreferences?: () => void }} [options]
 */
export function createFooter(options = {}) {
  const navLinks = FOOTER_LINKS.map((item) =>
    createElement('a', { href: item.path, dataset: { route: item.path } }, [item.label])
  );

  const navItems = [...navLinks];
  if (options.showPrivacyPreferences && typeof options.onOpenPrivacyPreferences === 'function') {
    navItems.push(
      createElement(
        'button',
        {
          id: 'footer-privacy-prefs-btn',
          type: 'button',
          className: 'footer-link-btn',
          onClick: options.onOpenPrivacyPreferences
        },
        ['Privacy Preferences']
      )
    );
  }

  const footer = createElement('footer', { className: 'site-footer' }, [
    createElement('div', { className: 'footer-inner' }, [
      createElement('div', { className: 'footer-brand' }, [
        createElement('strong', {}, ['Fortis']),
        createElement('span', {}, ['Local-first cryptographic password security.'])
      ]),
      createElement('nav', { className: 'footer-links', 'aria-label': 'Footer navigation' }, navItems)
    ])
  ]);

  return {
    element: footer,
    setActiveRoute(activePath) {
      for (const link of navLinks) {
        if (link.dataset.route === activePath) {
          link.setAttribute('aria-current', 'page');
        } else {
          link.removeAttribute('aria-current');
        }
      }
    }
  };
}
