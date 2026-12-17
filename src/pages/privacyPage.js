import { ROUTES } from '../config/constants.js';
import { getSiteConfig } from '../config/site.js';
import { isConsentManagementActive } from '../state/consent.js';
import { createElement } from '../utils/dom.js';

export function renderPrivacyPage(siteConfig = getSiteConfig()) {
  const analyticsActive = Boolean(siteConfig.analyticsEnabled && siteConfig.analyticsEndpoint);
  const consentActive = isConsentManagementActive(siteConfig);

  const element = createElement(
    'article',
    { className: 'editorial-container card stack editorial-prose', dataset: { reveal: 'true' } },
    [
      createElement('div', { className: 'row' }, [
        createElement('h1', { className: 'page-title' }, ['Privacy Policy']),
        createElement('span', { className: 'badge badge-warning' }, [
          'Owner Review Required Before Public Deployment'
        ])
      ]),
      createElement('p', { className: 'muted' }, [
        'This document describes the technical privacy behavior implemented in Fortis. Any owner-specific legal entity or disclosure contact details must be reviewed prior to public launch.'
      ]),
      createElement('h2', {}, ['1. Local Password Generation and Analysis']),
      createElement('p', {}, [
        'All password generation, passphrase generation, and password strength analysis execute locally in your browser. Fortis does not transmit generated passwords, analyzer inputs, partial passwords, or password-derived hashes to any server or third party, and does not query remote breach-checking APIs.'
      ]),
      createElement('h2', {}, ['2. Temporary Password Processing']),
      createElement('p', {}, [
        'Generated and entered secrets exist in temporary browser memory only and are cleared from application state and form fields when you click Clear, switch modes, or leave the page. Because JavaScript runtimes manage garbage collection automatically, Fortis cannot guarantee immediate physical RAM erasure.'
      ]),
      createElement('h2', {}, ['3. Non-Sensitive Preferences']),
      createElement('p', {}, [
        'Fortis stores non-sensitive UI preferences (color theme and generator configuration options such as length and character category toggles) in browser localStorage. Secret values are programmatically blocked from localStorage, sessionStorage, cookies, and URLs.'
      ]),
      createElement('h2', {}, ['4. Analytics & Cookies']),
      createElement('p', {}, [
        analyticsActive
          ? `Optional privacy-friendly analytics are enabled for non-tool pages only (never on /generator or /analyzer). ${consentActive ? 'Analytics load only after explicit user consent.' : 'Only minimal page paths are recorded without passwords, inputs, keystrokes, or clipboard data.'}`
          : 'Privacy-friendly analytics and tracking cookies are disabled by default. Fortis currently uses essential local storage only and does not set advertising or cross-site tracking cookies.'
      ]),
      createElement('h2', {}, ['5. Hosting Infrastructure & Server Logs']),
      createElement('p', {}, [
        'Fortis does not collect form submissions or operate a user database. Standard web server or reverse-proxy access logs (such as IP address, timestamp, and requested URL path) may be processed by the hosting provider solely for availability and abuse prevention.'
      ]),
      createElement('h2', {}, ['6. Security & Disclosure Channels']),
      createElement('p', {}, [
        'For vulnerability reports or security policy details, refer to the Responsible Disclosure policy and /.well-known/security.txt.'
      ]),
      createElement('div', { className: 'row' }, [
        createElement('a', { href: ROUTES.TERMS, className: 'btn btn-compact' }, [
          'Terms and Conditions'
        ]),
        createElement('a', { href: ROUTES.SECURITY_DISCLOSURE, className: 'btn btn-compact' }, [
          'Responsible Disclosure'
        ])
      ])
    ]
  );

  return { element };
}
