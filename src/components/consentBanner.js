import {
  isConsentManagementActive,
  loadConsent,
  saveConsent,
  withdrawConsent
} from '../state/consent.js';
import { createElement } from '../utils/dom.js';

/**
 * Minimal cookie and analytics consent controller.
 * Only renders a banner when optional consent-requiring analytics/cookies are enabled.
 * Rejection is presented with equal prominence to acceptance.
 *
 * @param {{
 *   siteConfig: ReturnType<import('../config/site.js').getSiteConfig>,
 *   storage?: Storage | null,
 *   onConsentChange?: (status: 'accepted' | 'rejected' | null) => void
 * }} options
 */
export function createConsentManager({ siteConfig, storage, onConsentChange }) {
  const active = isConsentManagementActive(siteConfig);
  const container = createElement('aside', {
    id: 'consent-banner',
    className: 'consent-banner',
    'aria-label': 'Privacy and cookie preferences',
    hidden: true
  });

  let managing = false;

  function renderBanner(forceOpen = false) {
    if (!active) {
      container.hidden = true;
      container.replaceChildren();
      return;
    }

    const current = loadConsent(storage);
    const shouldShow = forceOpen || current.status === null;
    container.hidden = !shouldShow;

    if (!shouldShow) {
      container.replaceChildren();
      return;
    }

    const acceptBtn = createElement(
      'button',
      {
        id: 'consent-accept-btn',
        type: 'button',
        className: 'btn',
        onClick: () => {
          saveConsent('accepted', storage);
          managing = false;
          renderBanner(false);
          onConsentChange?.('accepted');
        }
      },
      ['Accept optional cookies']
    );

    const rejectBtn = createElement(
      'button',
      {
        id: 'consent-reject-btn',
        type: 'button',
        className: 'btn',
        onClick: () => {
          saveConsent('rejected', storage);
          managing = false;
          renderBanner(false);
          onConsentChange?.('rejected');
        }
      },
      ['Reject optional cookies']
    );

    const manageBtn = createElement(
      'button',
      {
        id: 'consent-manage-btn',
        type: 'button',
        className: 'btn',
        'aria-expanded': String(managing),
        onClick: () => {
          managing = !managing;
          renderBanner(true);
        }
      },
      [managing ? 'Hide preferences' : 'Manage preferences']
    );

    const withdrawBtn = createElement(
      'button',
      {
        id: 'consent-withdraw-btn',
        type: 'button',
        className: 'btn btn-danger',
        hidden: current.status === null,
        onClick: () => {
          withdrawConsent(storage);
          managing = false;
          renderBanner(true);
          onConsentChange?.(null);
        }
      },
      ['Withdraw consent']
    );

    const detailsBox = createElement(
      'div',
      { id: 'consent-details', className: 'stack', hidden: !managing },
      [
        createElement('p', { className: 'muted' }, [
          'Essential storage: stores only non-sensitive theme and generator settings locally. Optional analytics: records minimal page paths only on non-tool pages and never captures passwords, inputs, or clipboard activity.'
        ]),
        createElement('p', { className: 'muted' }, [
          `Current choice: ${current.status ? current.status : 'not set'}.`
        ]),
        createElement('div', { className: 'row' }, [withdrawBtn])
      ]
    );

    container.replaceChildren(
      createElement('div', { className: 'consent-inner stack' }, [
        createElement('p', {}, [
          'Fortis uses essential local storage for theme and generator preferences. Optional privacy-friendly analytics are disabled unless you choose to accept them.'
        ]),
        createElement('div', { className: 'row' }, [acceptBtn, rejectBtn, manageBtn]),
        detailsBox
      ])
    );
  }

  renderBanner(false);

  return {
    element: container,
    isActive: active,
    openPreferences() {
      managing = true;
      renderBanner(true);
    },
    refresh() {
      renderBanner(false);
    }
  };
}
