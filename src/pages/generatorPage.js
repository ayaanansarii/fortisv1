import { createPassphraseGeneratorPanel } from '../components/passphraseGeneratorPanel.js';
import { createPasswordGeneratorPanel } from '../components/passwordGeneratorPanel.js';
import { ROUTES } from '../config/constants.js';
import { createElement } from '../utils/dom.js';
import { createBoltIcon, createLayersIcon, createShieldCheckIcon } from '../utils/icons.js';

export function renderGeneratorPage(deps = {}) {
  const passwordPanel = createPasswordGeneratorPanel(deps);
  const passphrasePanel = createPassphraseGeneratorPanel(deps);

  let activeMode = 'password';

  const passwordTabBtn = createElement(
    'button',
    {
      id: 'tab-password-mode',
      type: 'button',
      role: 'tab',
      className: 'btn tab-btn',
      'aria-selected': 'true',
      'aria-controls': 'panel-password-mode'
    },
    ['Password']
  );

  const passphraseTabBtn = createElement(
    'button',
    {
      id: 'tab-passphrase-mode',
      type: 'button',
      role: 'tab',
      className: 'btn tab-btn',
      'aria-selected': 'false',
      'aria-controls': 'panel-passphrase-mode'
    },
    ['Passphrase']
  );

  const passwordWrapper = createElement(
    'div',
    {
      id: 'panel-password-mode',
      role: 'tabpanel',
      'aria-labelledby': 'tab-password-mode'
    },
    [passwordPanel.element]
  );

  const passphraseWrapper = createElement(
    'div',
    {
      id: 'panel-passphrase-mode',
      role: 'tabpanel',
      'aria-labelledby': 'tab-passphrase-mode',
      hidden: true
    },
    [passphrasePanel.element]
  );

  function setMode(mode) {
    if (mode === activeMode) {
      return;
    }
    passwordPanel.cleanup();
    passphrasePanel.cleanup();

    activeMode = mode;
    const isPassword = mode === 'password';
    passwordTabBtn.setAttribute('aria-selected', String(isPassword));
    passphraseTabBtn.setAttribute('aria-selected', String(!isPassword));
    passwordWrapper.hidden = !isPassword;
    passphraseWrapper.hidden = isPassword;
  }

  passwordTabBtn.addEventListener('click', () => setMode('password'));
  passphraseTabBtn.addEventListener('click', () => setMode('passphrase'));

  const leftColumn = createElement('div', { className: 'split-left', dataset: { reveal: 'true' } }, [
    createElement('div', { className: 'stack' }, [
      createElement('h1', { className: 'split-title' }, [
        'Password ',
        createElement('br'),
        createElement('span', { className: 'title-emphasis' }, ['Generator'])
      ]),
      createElement('p', { className: 'split-subtitle' }, [
        'Create strong, random passwords and memorable passphrases with full control.'
      ])
    ]),
    createElement('div', { className: 'feature-list' }, [
      createElement('div', { className: 'feature-item' }, [
        createElement('span', { className: 'feature-icon-box' }, [createShieldCheckIcon()]),
        createElement('div', {}, [
          createElement('div', { className: 'feature-item-title' }, ['Secure']),
          createElement('div', { className: 'feature-item-desc' }, ['Cryptographically strong'])
        ])
      ]),
      createElement('div', { className: 'feature-item' }, [
        createElement('span', { className: 'feature-icon-box' }, [createLayersIcon()]),
        createElement('div', {}, [
          createElement('div', { className: 'feature-item-title' }, ['Private']),
          createElement('div', { className: 'feature-item-desc' }, ['Runs locally in your browser'])
        ])
      ]),
      createElement('div', { className: 'feature-item' }, [
        createElement('span', { className: 'feature-icon-box' }, [createBoltIcon()]),
        createElement('div', {}, [
          createElement('div', { className: 'feature-item-title' }, ['Instant']),
          createElement('div', { className: 'feature-item-desc' }, ['Generate in a click'])
        ])
      ])
    ])
  ]);

  const rightColumn = createElement(
    'div',
    { className: 'utility-card', dataset: { reveal: 'true' } },
    [
      createElement('div', { className: 'row' }, [
        createElement(
          'div',
          { className: 'mode-tabs', role: 'tablist', 'aria-label': 'Generator modes' },
          [passwordTabBtn, passphraseTabBtn]
        ),
        createElement('a', { href: ROUTES.ANALYZER, className: 'muted' }, [
          'Open Analyzer ↗'
        ])
      ]),
      passwordWrapper,
      passphraseWrapper
    ]
  );

  const element = createElement('div', { className: 'split-utility-layout' }, [
    leftColumn,
    rightColumn
  ]);

  return {
    element,
    cleanup() {
      passwordPanel.cleanup();
      passphrasePanel.cleanup();
    }
  };
}
