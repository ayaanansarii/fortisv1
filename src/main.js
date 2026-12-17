import '@fontsource/plus-jakarta-sans/latin-400.css';
import '@fontsource/plus-jakarta-sans/latin-500.css';
import '@fontsource/plus-jakarta-sans/latin-600.css';
import '@fontsource/plus-jakarta-sans/latin-700.css';
import '@fontsource/plus-jakarta-sans/latin-600-italic.css';
import '@fontsource/plus-jakarta-sans/latin-700-italic.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import '@fontsource/jetbrains-mono/latin-600.css';

import './styles/reset.css';
import './styles/variables.css';
import './styles/layout.css';
import './styles/components.css';

import { createConsentManager } from './components/consentBanner.js';
import { createFooter } from './components/footer.js';
import { createHeader } from './components/header.js';
import { ROUTES } from './config/constants.js';
import { getSiteConfig } from './config/site.js';
import { renderAboutPage } from './pages/aboutPage.js';
import { renderAnalyzerPage } from './pages/analyzerPage.js';
import { renderDisclosurePage } from './pages/disclosurePage.js';
import { renderGeneratorPage } from './pages/generatorPage.js';
import { renderHomePage } from './pages/homePage.js';
import { renderNotFoundPage } from './pages/notFoundPage.js';
import { renderPrivacyPage } from './pages/privacyPage.js';
import { renderResourcesPage } from './pages/resourcesPage.js';
import { renderTermsPage } from './pages/termsPage.js';
import { Router } from './router.js';
import { createAnalyticsClient } from './services/analytics.js';
import { loadPreferences, savePreference } from './state/preferences.js';
import { createElement } from './utils/dom.js';
import { applyRouteSeo } from './utils/seo.js';

function applyThemeToDocument(theme) {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  const themeColorMeta = document.head.querySelector('meta[name="theme-color"]');
  if (themeColorMeta) {
    themeColorMeta.setAttribute('content', theme === 'dark' ? '#060B14' : '#F2F5FA');
  }
}

export function buildRoutes(deps = {}) {
  const siteConfig = deps.siteConfig ?? getSiteConfig();

  return {
    [ROUTES.HOME]: { title: 'Home', render: () => renderHomePage() },
    [ROUTES.GENERATOR]: { title: 'Generator', render: () => renderGeneratorPage(deps) },
    [ROUTES.ANALYZER]: { title: 'Analyzer', render: () => renderAnalyzerPage() },
    [ROUTES.ABOUT]: { title: 'About', render: () => renderAboutPage(siteConfig) },
    [ROUTES.RESOURCES]: { title: 'Resources', render: () => renderResourcesPage() },
    [ROUTES.PRIVACY]: {
      title: 'Privacy Policy',
      render: () => renderPrivacyPage(siteConfig)
    },
    [ROUTES.TERMS]: { title: 'Terms and Conditions', render: () => renderTermsPage() },
    [ROUTES.SECURITY_DISCLOSURE]: {
      title: 'Responsible Vulnerability Disclosure',
      render: () => renderDisclosurePage(siteConfig)
    }
  };
}

export function mountApp(rootElement, deps = {}) {
  const siteConfig = deps.siteConfig ?? getSiteConfig();
  const preferences = loadPreferences();
  let currentTheme = preferences.theme === 'light' ? 'light' : 'dark';
  applyThemeToDocument(currentTheme);

  const skipLink = createElement(
    'a',
    { href: '#main-content', className: 'skip-link' },
    ['Skip to main content']
  );

  const mainMount = createElement('main', {
    id: 'main-content',
    className: 'main-content',
    tabindex: '-1'
  });

  const header = createHeader({
    theme: currentTheme,
    onToggleTheme() {
      currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
      applyThemeToDocument(currentTheme);
      header.setThemeLabel(currentTheme);
      savePreference('theme', currentTheme);
    }
  });

  const analytics = createAnalyticsClient({
    siteConfig,
    storage: deps.storage,
    transport: deps.analyticsTransport
  });

  function syncStickyCtaVisibility() {
    const stickyCta = rootElement.querySelector('#home-sticky-cta');
    if (!stickyCta) return;
    stickyCta.hidden = !consentManager.element.hidden;
  }

  const consentManager = createConsentManager({
    siteConfig,
    storage: deps.storage,
    onConsentChange(status) {
      syncStickyCtaVisibility();
      if (status === 'accepted' && router.currentPath) {
        analytics.trackPageView(router.currentPath);
      }
    }
  });

  const footer = createFooter({
    showPrivacyPreferences: consentManager.isActive,
    onOpenPrivacyPreferences: () => {
      consentManager.openPreferences();
      syncStickyCtaVisibility();
    }
  });

  const shell = createElement('div', { className: 'app-shell' }, [
    skipLink,
    header.element,
    mainMount,
    consentManager.element,
    footer.element
  ]);

  rootElement.replaceChildren(shell);

  const router = new Router({
    routes: buildRoutes({ ...deps, siteConfig }),
    notFound: { title: '404 Not Found', render: (ctx) => renderNotFoundPage(ctx) },
    mountNode: mainMount,
    onRouteChange(activePath) {
      header.setActiveRoute(activePath);
      footer.setActiveRoute(activePath);
      applyRouteSeo(activePath, siteConfig);
      syncStickyCtaVisibility();
      analytics.trackPageView(activePath);
    }
  });

  const handlePageHide = () => {
    router._runCleanup();
  };
  window.addEventListener('pagehide', handlePageHide);

  router.start();

  return {
    router,
    consentManager,
    destroy() {
      window.removeEventListener('pagehide', handlePageHide);
      router.destroy();
    }
  };
}

if (typeof document !== 'undefined') {
  const appRoot = document.getElementById('app');
  if (appRoot) {
    mountApp(appRoot);
  }
}
