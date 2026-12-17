import { ROUTES } from '../config/constants.js';
import { analyzeUserPassword, ensureZxcvbnReady } from '../core/analysis/analyzer.js';
import { createElement } from '../utils/dom.js';
import {
  createBulbIcon,
  createClearIcon,
  createClockIcon,
  createEyeIcon,
  createKeyIcon,
  createLayersIcon,
  createShieldCheckIcon
} from '../utils/icons.js';

const PATTERN_LABELS = [
  { key: 'commonPassword', label: 'Common password' },
  { key: 'dictionaryPattern', label: 'Dictionary pattern' },
  { key: 'substitutionPattern', label: 'L33t substitution' },
  { key: 'keyboardPattern', label: 'Keyboard pattern' },
  { key: 'sequentialCharacters', label: 'Sequential chars' },
  { key: 'repeatedCharacters', label: 'Repeated chars' },
  { key: 'dateOrYearPattern', label: 'Date / year' }
];

/**
 * Reference-matched local Password Analyzer panel.
 * Evaluates input in real time (and via the primary Analyze Password button) using bundled zxcvbn-ts.
 */
export function createPasswordAnalyzerPanel() {
  let isVisible = false;

  const passwordInput = createElement('input', {
    id: 'az-password-input',
    type: 'password',
    className: 'secret-input',
    autocomplete: 'off',
    autocorrect: 'off',
    autocapitalize: 'off',
    spellcheck: 'false',
    placeholder: 'Enter your password to analyze',
    'aria-label': 'Password to analyze'
  });

  const eyeIconSlot = createElement('span', { className: 'row', 'aria-hidden': 'true' }, [
    createEyeIcon(false)
  ]);

  const toggleBtn = createElement(
    'button',
    {
      id: 'az-toggle-btn',
      type: 'button',
      className: 'btn btn-compact btn-icon-only',
      'aria-label': 'Show password',
      'aria-pressed': 'false',
      title: 'Show password'
    },
    [eyeIconSlot]
  );

  const clearBtn = createElement(
    'button',
    {
      id: 'az-clear-btn',
      type: 'button',
      className: 'btn btn-compact btn-icon-only btn-danger',
      'aria-label': 'Clear password',
      title: 'Clear password'
    },
    [createClearIcon()]
  );

  const analyzeBtn = createElement(
    'button',
    {
      id: 'az-analyze-btn',
      type: 'button',
      className: 'btn btn-primary'
    },
    ['Analyze Password →']
  );

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const ringSvg = document.createElementNS(SVG_NS, 'svg');
  ringSvg.setAttribute('viewBox', '0 0 108 108');
  ringSvg.setAttribute('aria-hidden', 'true');
  const ringTrack = document.createElementNS(SVG_NS, 'circle');
  ringTrack.setAttribute('class', 'ring-track');
  ringTrack.setAttribute('cx', '54');
  ringTrack.setAttribute('cy', '54');
  ringTrack.setAttribute('r', '44');
  const ringProgress = document.createElementNS(SVG_NS, 'circle');
  ringProgress.setAttribute('class', 'ring-progress');
  ringProgress.setAttribute('cx', '54');
  ringProgress.setAttribute('cy', '54');
  ringProgress.setAttribute('r', '44');
  ringSvg.appendChild(ringTrack);
  ringSvg.appendChild(ringProgress);

  const ringTierEl = createElement('span', { id: 'az-ring-tier', className: 'ring-tier' }, ['—']);
  const ringGauge = createElement(
    'div',
    { id: 'az-strength-fill', className: 'ring-gauge', dataset: { level: 'none' } },
    [
      ringSvg,
      createElement('div', { className: 'ring-center' }, [
        ringTierEl,
        createElement('span', { className: 'ring-sub' }, ['Strength'])
      ])
    ]
  );

  const strengthBadge = createElement('span', { id: 'az-strength-label', className: 'badge' }, [
    createShieldCheckIcon('ui-icon-sm'),
    'Not analyzed'
  ]);
  const strengthSummaryEl = createElement('p', { id: 'az-summary-text', className: 'muted' }, [
    'Enter a password above to evaluate guessing resistance and pattern risks locally.'
  ]);
  const resistanceText = createElement('span', { id: 'az-resistance-text', className: 'stat-value' }, [
    '—'
  ]);
  const crackTimeText = createElement('span', { id: 'az-crack-time', className: 'stat-value' }, [
    '—'
  ]);
  const patternCountText = createElement('span', { id: 'az-pattern-count', className: 'stat-value' }, [
    'None'
  ]);

  const compositionEl = createElement('div', { id: 'az-composition', className: 'tag-row' });
  const patternTagsEl = createElement('div', { id: 'az-patterns', className: 'tag-row' });
  const findingsList = createElement('ul', { id: 'az-findings', className: 'finding-list' });
  const scenariosGrid = createElement('div', { id: 'az-scenarios', className: 'scenario-grid' });
  const recommendationsList = createElement('ul', {
    id: 'az-recommendations',
    className: 'finding-list'
  });
  const technicalNotesEl = createElement('div', { id: 'az-technical-notes', className: 'stack' });

  const resultsContainer = createElement(
    'div',
    { id: 'az-results', className: 'analyzer-result-panel', hidden: true },
    [
      createElement('div', { className: 'analyzer-ring-row' }, [
        ringGauge,
        createElement('div', { className: 'stack' }, [
          createElement('div', { className: 'row', 'aria-live': 'polite' }, [strengthBadge]),
          strengthSummaryEl,
          patternTagsEl
        ])
      ]),
      createElement('div', { className: 'analyzer-metrics-strip' }, [
        createElement('div', { className: 'analyzer-metric-item' }, [
          createKeyIcon(),
          createElement('div', {}, [
            createElement('div', { className: 'muted' }, ['Est. Resistance']),
            resistanceText
          ])
        ]),
        createElement('div', { className: 'analyzer-metric-item' }, [
          createClockIcon(),
          createElement('div', {}, [
            createElement('div', { className: 'muted' }, ['Offline Slow Hash']),
            crackTimeText
          ])
        ]),
        createElement('div', { className: 'analyzer-metric-item' }, [
          createLayersIcon(),
          createElement('div', {}, [
            createElement('div', { className: 'muted' }, ['Patterns Found']),
            patternCountText
          ])
        ])
      ]),
      createElement('div', { className: 'suggestions-box' }, [
        createBulbIcon(),
        createElement('div', { className: 'stack' }, [
          createElement('strong', {}, ['Suggestions & Findings']),
          findingsList,
          recommendationsList,
          createElement('div', { className: 'row' }, [
            createElement('a', { href: ROUTES.GENERATOR, className: 'btn btn-primary btn-compact' }, [
              'Generate Stronger Password ↗'
            ])
          ])
        ])
      ]),
      createElement('details', { className: 'fieldset' }, [
        createElement('summary', {}, ['Attack scenarios & technical details']),
        createElement('div', { className: 'stack details-body' }, [
          scenariosGrid,
          createElement('p', { className: 'muted' }, [
            'Disclaimer: Estimates assume fixed guessing rates, not guarantees. Actual attack resistance depends on hashing algorithms, rate limiting, attacker hardware, and whether the password was exposed in a breach.'
          ]),
          compositionEl,
          technicalNotesEl
        ])
      ])
    ]
  );

  function setStrengthBadge(label, level) {
    strengthBadge.replaceChildren(createShieldCheckIcon('ui-icon-sm'), `Strength: ${label}`);
    strengthBadge.className =
      level === 'very-weak' || level === 'weak'
        ? 'badge badge-danger'
        : level === 'fair'
          ? 'badge badge-warning'
          : 'badge badge-success';
  }

  function renderAnalysis(value) {
    const result = analyzeUserPassword(value);

    if (result.isEmpty) {
      strengthBadge.replaceChildren(createShieldCheckIcon('ui-icon-sm'), 'Not analyzed');
      strengthBadge.className = 'badge';
      ringTierEl.textContent = '—';
      ringGauge.dataset.level = 'none';
      resistanceText.textContent = '—';
      crackTimeText.textContent = '—';
      patternCountText.textContent = 'None';
      resultsContainer.hidden = true;
      compositionEl.replaceChildren();
      patternTagsEl.replaceChildren();
      findingsList.replaceChildren();
      scenariosGrid.replaceChildren();
      recommendationsList.replaceChildren();
      technicalNotesEl.replaceChildren();
      return;
    }

    resultsContainer.hidden = false;
    setStrengthBadge(result.strength.label, result.strength.level);
    ringTierEl.textContent = result.strength.label;
    ringGauge.dataset.level = result.strength.level;

    resistanceText.textContent = `~${result.guessingResistance.estimatedBits} bits`;
    const slowScenario = result.scenarios.find((s) => s.id === 'offline-slow');
    crackTimeText.textContent = slowScenario
      ? slowScenario.estimatedTime.replace(' under assumed rate (not a guarantee)', '')
      : '—';

    const detectedPatterns = PATTERN_LABELS.filter((item) => result.patterns[item.key]);
    patternCountText.textContent =
      detectedPatterns.length === 0 ? 'None' : String(detectedPatterns.length);

    strengthSummaryEl.textContent =
      result.strength.level === 'strong' || result.strength.level === 'very-strong'
        ? 'High model-based guessing resistance under local pattern checks (verify uniqueness and enable MFA).'
        : 'Vulnerable to automated guessing. Increase length and remove predictable patterns.';

    const compBadges = [
      `Length: ${result.length} chars`,
      `Unique: ${result.uniqueCharCount}`,
      `Uppercase: ${result.categories.uppercase ? 'Yes' : 'No'}`,
      `Lowercase: ${result.categories.lowercase ? 'Yes' : 'No'}`,
      `Numbers: ${result.categories.numbers ? 'Yes' : 'No'}`,
      `Special: ${result.categories.special ? 'Yes' : 'No'}`,
      `Unicode: ${result.categories.unicode ? 'Yes' : 'No'}`
    ];
    compositionEl.replaceChildren(
      ...compBadges.map((text) => createElement('span', { className: 'badge' }, [text]))
    );

    technicalNotesEl.replaceChildren(
      createElement('p', { className: 'muted' }, [
        `Model-based guessing resistance: approx. 10^${result.guessingResistance.guessesLog10} guesses (~${result.guessingResistance.estimatedBits} bits). Distinct from mathematical generator entropy.`
      ]),
      ...(result.analysisTruncated
        ? [
            createElement('p', { className: 'muted' }, [
              `Evaluated first ${result.analyzedWindowLength} characters out of ${result.length} total characters.`
            ])
          ]
        : [])
    );

    if (detectedPatterns.length > 0) {
      patternTagsEl.replaceChildren(
        ...detectedPatterns.map((item) =>
          createElement('span', { className: 'badge badge-warning' }, [`Detected: ${item.label}`])
        )
      );
    } else {
      patternTagsEl.replaceChildren(
        createElement('span', { className: 'badge badge-success' }, ['No common patterns flagged'])
      );
    }

    findingsList.replaceChildren(
      ...result.findings.map((finding) => createElement('li', {}, [finding]))
    );

    scenariosGrid.replaceChildren(
      ...result.scenarios.map((scenario) =>
        createElement('div', { className: 'scenario-card stack' }, [
          createElement('strong', {}, [scenario.label]),
          createElement('span', { className: 'muted' }, [`Assumed rate: ${scenario.assumedRateLabel}`]),
          createElement('span', {}, [`Estimated time: ${scenario.estimatedTime}`])
        ])
      )
    );

    recommendationsList.replaceChildren(
      ...result.recommendations.map((rec) => createElement('li', {}, [rec]))
    );
  }

  function updateToggleIcon(visible) {
    eyeIconSlot.replaceChildren(createEyeIcon(visible));
    const label = visible ? 'Hide password' : 'Show password';
    toggleBtn.setAttribute('aria-label', label);
    toggleBtn.setAttribute('title', label);
    toggleBtn.setAttribute('aria-pressed', String(visible));
  }

  function clearState() {
    passwordInput.value = '';
    isVisible = false;
    passwordInput.type = 'password';
    updateToggleIcon(false);
    renderAnalysis('');
  }

  passwordInput.addEventListener('input', () => {
    renderAnalysis(passwordInput.value);
  });

  analyzeBtn.addEventListener('click', () => {
    renderAnalysis(passwordInput.value);
  });

  toggleBtn.addEventListener('click', () => {
    isVisible = !isVisible;
    passwordInput.type = isVisible ? 'text' : 'password';
    updateToggleIcon(isVisible);
  });

  clearBtn.addEventListener('click', clearState);

  ensureZxcvbnReady()
    .then(() => {
      if (passwordInput.value) {
        renderAnalysis(passwordInput.value);
      }
    })
    .catch(() => {});

  const element = createElement('section', { className: 'stack', 'aria-labelledby': 'az-heading' }, [
    createElement('h2', { id: 'az-heading', className: 'visually-hidden' }, [
      'Local Password Analyzer Controls'
    ]),
    createElement('div', { className: 'output-bar' }, [
      passwordInput,
      toggleBtn,
      clearBtn
    ]),
    createElement('div', { className: 'row', style: 'justify-content: center;' }, [analyzeBtn]),
    resultsContainer,
    createElement('div', { className: 'alert alert-info' }, [
      'Privacy notice: All analysis runs locally on your device using bundled zxcvbn-ts. Entered passwords are never transmitted, logged, or stored. Fortis does not check whether a password has appeared in a data breach; use only on trusted devices.'
    ])
  ]);

  return {
    element,
    cleanup: clearState
  };
}
