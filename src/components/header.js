import { APP_NAME, ROUTES } from '../config/constants.js';
import { createElement } from '../utils/dom.js';
import { createFortisMark, createMenuIcon, createThemeIcon } from '../utils/icons.js';

const PRIMARY_NAV_ITEMS = [
  { label: 'Home', path: ROUTES.HOME },
  { label: 'Generator', path: ROUTES.GENERATOR },
  { label: 'Analyzer', path: ROUTES.ANALYZER },
  { label: 'About', path: ROUTES.ABOUT }
];

/**
 * Reference-matched navigation bar:
 * Left: Shield emblem + Fortis wordmark
 * Center: Floating pill container (Home, Generator, Analyzer, About)
 * Right: Contextual action pill (Analyze Password / Generate Password) + Theme toggle + Mobile menu
 *
 * @param {{ theme: 'light' | 'dark', onToggleTheme: () => void }} props
 */
export function createHeader({ theme, onToggleTheme }) {
  let mobileMenuOpen = false;

  const desktopLinks = PRIMARY_NAV_ITEMS.map((item) =>
    createElement(
      'a',
      {
        href: item.path,
        className: 'nav-link',
        dataset: { route: item.path }
      },
      [item.label]
    )
  );

  const mobileLinks = PRIMARY_NAV_ITEMS.map((item) =>
    createElement(
      'a',
      {
        href: item.path,
        className: 'nav-link',
        dataset: { route: item.path }
      },
      [item.label]
    )
  );

  const headerCta = createElement(
    'a',
    {
      id: 'header-cta-link',
      href: ROUTES.GENERATOR,
      className: 'btn btn-primary btn-compact header-cta'
    },
    ['Generate Password ↗']
  );

  const themeIconSlot = createElement('span', { className: 'row', 'aria-hidden': 'true' }, [
    createThemeIcon(theme)
  ]);

  const themeButton = createElement(
    'button',
    {
      type: 'button',
      className: 'btn btn-compact btn-icon-only',
      id: 'theme-toggle-btn',
      'aria-label': theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme',
      title: theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme',
      onClick: onToggleTheme
    },
    [themeIconSlot]
  );

  const mobileMenuBtn = createElement(
    'button',
    {
      type: 'button',
      className: 'btn btn-compact btn-icon-only mobile-menu-toggle',
      id: 'mobile-menu-btn',
      'aria-label': 'Toggle navigation menu',
      'aria-expanded': 'false',
      'aria-controls': 'mobile-nav-drawer'
    },
    [createMenuIcon()]
  );

  const mobileDrawer = createElement(
    'nav',
    {
      id: 'mobile-nav-drawer',
      className: 'mobile-nav-drawer',
      'aria-label': 'Mobile navigation',
      dataset: { open: 'false' },
      hidden: true
    },
    mobileLinks
  );

  function setMobileMenuOpen(open) {
    mobileMenuOpen = open;
    mobileMenuBtn.setAttribute('aria-expanded', String(open));
    mobileDrawer.dataset.open = String(open);
    mobileDrawer.hidden = !open;
  }

  mobileMenuBtn.addEventListener('click', () => {
    setMobileMenuOpen(!mobileMenuOpen);
  });

  const header = createElement('header', { className: 'site-header' }, [
    createElement('div', { className: 'header-inner' }, [
      createElement('a', { href: ROUTES.HOME, className: 'brand-link' }, [
        createFortisMark(),
        createElement('span', {}, [APP_NAME])
      ]),
      createElement(
        'nav',
        { className: 'nav-pill', 'aria-label': 'Primary navigation' },
        desktopLinks
      ),
      createElement('div', { className: 'header-actions' }, [
        headerCta,
        themeButton,
        mobileMenuBtn
      ])
    ]),
    mobileDrawer
  ]);

  return {
    element: header,
    setActiveRoute(activePath) {
      for (const link of [...desktopLinks, ...mobileLinks]) {
        if (link.dataset.route === activePath) {
          link.setAttribute('aria-current', 'page');
        } else {
          link.removeAttribute('aria-current');
        }
      }

      if (activePath === ROUTES.GENERATOR) {
        headerCta.setAttribute('href', ROUTES.ANALYZER);
        headerCta.textContent = 'Analyze Password ↗';
      } else {
        headerCta.setAttribute('href', ROUTES.GENERATOR);
        headerCta.textContent = 'Generate Password ↗';
      }

      setMobileMenuOpen(false);
    },
    setThemeLabel(nextTheme) {
      themeIconSlot.replaceChildren(createThemeIcon(nextTheme));
      const label = nextTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
      themeButton.setAttribute('aria-label', label);
      themeButton.setAttribute('title', label);
    }
  };
}
