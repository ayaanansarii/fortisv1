import { PASSPHRASE_LIMITS, PASSPHRASE_SEPARATORS } from '../config/constants.js';
import { analyzeSecret } from '../core/analysis/analyzer.js';
import { generatePassphrase, PASSPHRASE_SYMBOLS } from '../core/passphrase/generator.js';
import { WORDLIST_METADATA, ensureWordlistReady, isWordlistReady } from '../core/passphrase/wordlist.js';
import { loadPreferences, savePreference } from '../state/preferences.js';
import { copyToClipboard } from '../utils/clipboard.js';
import { createElement } from '../utils/dom.js';
import {
  createClearIcon,
  createCopyIcon,
  createEyeIcon,
  createInfoIcon,
  createRefreshIcon,
  createShieldCheckIcon
} from '../utils/icons.js';

/**
 * Reference-matched Passphrase Generator panel using the locally bundled EFF Large Wordlist.
 */
export function createPassphraseGeneratorPanel(deps = {}) {
  const prefs = loadPreferences();
  let currentOptions = {
    wordCount: PASSPHRASE_LIMITS.DEFAULT_WORDS,
    separator: '-',
    capitalize: false,
    includeNumber: false,
    includeSymbol: false,
    ...prefs.passphraseOptions
  };

  if (
    !Number.isInteger(currentOptions.wordCount) ||
    currentOptions.wordCount < PASSPHRASE_LIMITS.MIN_WORDS ||
    currentOptions.wordCount > PASSPHRASE_LIMITS.MAX_WORDS
  ) {
    currentOptions.wordCount = PASSPHRASE_LIMITS.DEFAULT_WORDS;
  }

  let currentPassphrase = '';
  let isVisible = true;

  const wordCountRange = createElement('input', {
    id: 'pp-wordcount-range',
    type: 'range',
    className: 'range-slider',
    min: PASSPHRASE_LIMITS.MIN_WORDS,
    max: PASSPHRASE_LIMITS.MAX_WORDS,
    step: 1,
    value: currentOptions.wordCount,
    'aria-label': 'Passphrase word count slider'
  });

  const wordCountNumber = createElement('input', {
    id: 'pp-wordcount-number',
    type: 'number',
    className: 'numeric-badge-input',
    min: PASSPHRASE_LIMITS.MIN_WORDS,
    max: PASSPHRASE_LIMITS.MAX_WORDS,
    step: 1,
    value: currentOptions.wordCount,
    'aria-label': 'Passphrase word count value'
  });

  const isPresetSeparator = PASSPHRASE_SEPARATORS.some((s) => s.value === currentOptions.separator);

  const separatorSelect = createElement(
    'select',
    {
      id: 'pp-separator-select',
      className: 'select-input'
    },
    [
      ...PASSPHRASE_SEPARATORS.map((sep) =>
        createElement(
          'option',
          {
            value: sep.value,
            selected: isPresetSeparator && sep.value === currentOptions.separator
          },
          [sep.label]
        )
      ),
      createElement(
        'option',
        {
          value: '__custom__',
          selected: !isPresetSeparator
        },
        ['Custom separator']
      )
    ]
  );

  const customSeparatorInput = createElement('input', {
    id: 'pp-custom-separator',
    type: 'text',
    className: 'text-input',
    maxlength: PASSPHRASE_LIMITS.MAX_SEPARATOR_LENGTH,
    value: isPresetSeparator ? '' : currentOptions.separator,
    placeholder: 'e.g. ::',
    hidden: isPresetSeparator,
    'aria-label': 'Custom separator'
  });

  const capitalizeCheckbox = createElement('input', {
    id: 'pp-opt-capitalize',
    type: 'checkbox',
    checked: currentOptions.capitalize
  });

  const numberCheckbox = createElement('input', {
    id: 'pp-opt-number',
    type: 'checkbox',
    checked: currentOptions.includeNumber
  });

  const symbolCheckbox = createElement('input', {
    id: 'pp-opt-symbol',
    type: 'checkbox',
    checked: currentOptions.includeSymbol
  });

  const outputInput = createElement('input', {
    id: 'pp-output',
    type: 'text',
    className: 'secret-input',
    readonly: true,
    autocomplete: 'off',
    autocorrect: 'off',
    autocapitalize: 'off',
    spellcheck: 'false',
    placeholder: 'Click Generate Passphrase',
    'aria-label': 'Generated passphrase'
  });

  const eyeIconSlot = createElement('span', { className: 'row', 'aria-hidden': 'true' }, [
    createEyeIcon(true)
  ]);

  const toggleVisibilityBtn = createElement(
    'button',
    {
      id: 'pp-toggle-btn',
      type: 'button',
      className: 'btn btn-compact btn-icon-only',
      'aria-label': 'Hide passphrase',
      'aria-pressed': 'true',
      title: 'Hide passphrase'
    },
    [eyeIconSlot]
  );

  const copyBtn = createElement(
    'button',
    {
      id: 'pp-copy-btn',
      type: 'button',
      className: 'btn btn-compact btn-icon-only',
      'aria-label': 'Copy passphrase',
      title: 'Copy passphrase'
    },
    [createCopyIcon()]
  );

  const regenerateBtn = createElement(
    'button',
    {
      id: 'pp-regenerate-btn',
      type: 'button',
      className: 'btn btn-compact btn-icon-only',
      'aria-label': 'Regenerate passphrase',
      title: 'Regenerate passphrase'
    },
    [createRefreshIcon()]
  );

  const clearBtn = createElement(
    'button',
    {
      id: 'pp-clear-btn',
      type: 'button',
      className: 'btn btn-compact btn-icon-only btn-danger',
      'aria-label': 'Clear passphrase',
      title: 'Clear passphrase'
    },
    [createClearIcon()]
  );

  const generateBtn = createElement(
    'button',
    {
      id: 'pp-generate-btn',
      type: 'button',
      className: 'btn btn-primary btn-compact'
    },
    ['Generate Passphrase']
  );

  const errorBanner = createElement('div', {
    id: 'pp-error-banner',
    className: 'alert alert-error',
    role: 'alert',
    hidden: true
  });

  const statusBanner = createElement('div', {
    id: 'pp-status-banner',
    className: 'alert alert-info',
    'aria-live': 'polite',
    hidden: true
  });

  const segmentBars = [0, 1, 2, 3, 4].map(() =>
    createElement('div', { className: 'segment-bar' })
  );
  const strengthMeterEl = createElement(
    'div',
    {
      id: 'pp-strength-fill',
      className: 'segment-meter',
      dataset: { level: 'none' },
      'aria-hidden': 'true'
    },
    segmentBars
  );

  const strengthLabelEl = createElement('span', { id: 'pp-strength-label', className: 'badge' }, [
    createShieldCheckIcon('ui-icon-sm'),
    'Not generated'
  ]);
  const entropyTextEl = createElement('span', { id: 'pp-entropy-text', className: 'stat-value' }, [
    '—'
  ]);
  const lengthTextEl = createElement('span', { id: 'pp-length-text', className: 'stat-value' }, [
    '—'
  ]);

  function getActiveSeparator() {
    if (separatorSelect.value === '__custom__') {
      return customSeparatorInput.value;
    }
    return separatorSelect.value;
  }

  function syncOptionsFromInputs() {
    currentOptions = {
      wordCount: Number(wordCountNumber.value),
      separator: getActiveSeparator(),
      capitalize: capitalizeCheckbox.checked,
      includeNumber: numberCheckbox.checked,
      includeSymbol: symbolCheckbox.checked
    };
    savePreference('passphraseOptions', currentOptions);
  }

  function showError(message) {
    errorBanner.textContent = message;
    errorBanner.hidden = false;
  }

  function clearError() {
    errorBanner.textContent = '';
    errorBanner.hidden = true;
  }

  function showStatus(message, variant = 'info') {
    statusBanner.className = `alert alert-${variant}`;
    statusBanner.textContent = message;
    statusBanner.hidden = false;
  }

  function clearStatus() {
    statusBanner.textContent = '';
    statusBanner.hidden = true;
  }

  function setStrengthBadgeText(text) {
    strengthLabelEl.replaceChildren(createShieldCheckIcon('ui-icon-sm'), text);
  }

  function clearSecretState() {
    currentPassphrase = '';
    outputInput.value = '';
    setStrengthBadgeText('Not generated');
    entropyTextEl.textContent = '—';
    lengthTextEl.textContent = '—';
    strengthMeterEl.dataset.level = 'none';
    clearStatus();
    clearError();
  }

  async function runGeneration() {
    clearError();
    clearStatus();
    syncOptionsFromInputs();

    try {
      if (!isWordlistReady()) {
        await ensureWordlistReady();
      }
      const result = generatePassphrase(currentOptions, deps.cryptoProvider);
      currentPassphrase = result.passphrase;
      outputInput.value = result.passphrase;

      const analysis = analyzeSecret(result.passphrase, {
        knownEntropyBits: result.entropy.bits,
        isPassphrase: true
      });

      setStrengthBadgeText(analysis.strength.label);
      entropyTextEl.textContent = `${result.entropy.bits} bits`;
      lengthTextEl.textContent = `${result.characterLength} chars (${result.wordCount} words)`;
      strengthMeterEl.dataset.level = analysis.strength.level;
    } catch (error) {
      clearSecretState();
      showError(error instanceof Error ? error.message : 'Unable to generate passphrase.');
    }
  }

  wordCountRange.addEventListener('input', () => {
    wordCountNumber.value = wordCountRange.value;
    syncOptionsFromInputs();
  });

  wordCountNumber.addEventListener('input', () => {
    const val = Number(wordCountNumber.value);
    if (
      Number.isInteger(val) &&
      val >= PASSPHRASE_LIMITS.MIN_WORDS &&
      val <= PASSPHRASE_LIMITS.MAX_WORDS
    ) {
      wordCountRange.value = String(val);
      clearError();
    }
    syncOptionsFromInputs();
  });

  separatorSelect.addEventListener('change', () => {
    customSeparatorInput.hidden = separatorSelect.value !== '__custom__';
    clearError();
    syncOptionsFromInputs();
  });

  customSeparatorInput.addEventListener('input', () => {
    clearError();
    syncOptionsFromInputs();
  });

  for (const checkbox of [capitalizeCheckbox, numberCheckbox, symbolCheckbox]) {
    checkbox.addEventListener('change', syncOptionsFromInputs);
  }

  generateBtn.addEventListener('click', runGeneration);
  regenerateBtn.addEventListener('click', runGeneration);
  ensureWordlistReady().catch(() => {});

  toggleVisibilityBtn.addEventListener('click', () => {
    isVisible = !isVisible;
    outputInput.type = isVisible ? 'text' : 'password';
    eyeIconSlot.replaceChildren(createEyeIcon(isVisible));
    const label = isVisible ? 'Hide passphrase' : 'Show passphrase';
    toggleVisibilityBtn.setAttribute('aria-label', label);
    toggleVisibilityBtn.setAttribute('title', label);
    toggleVisibilityBtn.setAttribute('aria-pressed', String(isVisible));
  });

  copyBtn.addEventListener('click', async () => {
    const result = await copyToClipboard(currentPassphrase, deps.clipboardApi);
    if (result.ok) {
      showStatus(result.message, 'success');
    } else {
      showStatus(result.message, 'warning');
      if (result.allowManualFallback && currentPassphrase) {
        if (!isVisible) {
          isVisible = true;
          outputInput.type = 'text';
          eyeIconSlot.replaceChildren(createEyeIcon(true));
          toggleVisibilityBtn.setAttribute('aria-pressed', 'true');
        }
        outputInput.focus();
        outputInput.select();
      }
    }
  });

  clearBtn.addEventListener('click', () => {
    clearSecretState();
    showStatus('Passphrase cleared from application memory and display.', 'info');
  });

  const element = createElement('section', { className: 'stack', 'aria-labelledby': 'pp-heading' }, [
    createElement('h2', { id: 'pp-heading', className: 'visually-hidden' }, [
      'Passphrase Generator Controls'
    ]),
    errorBanner,
    createElement('div', { className: 'output-bar' }, [
      outputInput,
      toggleVisibilityBtn,
      copyBtn,
      regenerateBtn,
      clearBtn
    ]),
    createElement('div', { className: 'strength-strip' }, [
      createElement('span', { className: 'strength-strip-label' }, ['Strength']),
      strengthMeterEl,
      strengthLabelEl
    ]),
    statusBanner,
    createElement('div', { className: 'length-control-row' }, [
      createElement('label', { for: 'pp-wordcount-number' }, ['Words']),
      wordCountNumber,
      wordCountRange,
      createElement('span', { className: 'muted' }, [
        `${PASSPHRASE_LIMITS.MIN_WORDS} – ${PASSPHRASE_LIMITS.MAX_WORDS}`
      ]),
      generateBtn
    ]),
    createElement('div', { className: 'row' }, [
      createElement('label', { for: 'pp-separator-select', className: 'muted' }, ['Separator:']),
      separatorSelect,
      customSeparatorInput
    ]),
    createElement('div', { className: 'control-grid' }, [
      createElement('label', { className: 'checkbox-label', for: 'pp-opt-capitalize' }, [
        capitalizeCheckbox,
        createElement('span', {}, ['Capitalize words (0 bits added)'])
      ]),
      createElement('label', { className: 'checkbox-label', for: 'pp-opt-number' }, [
        numberCheckbox,
        createElement('span', {}, ['Include random 2-digit number'])
      ]),
      createElement('label', { className: 'checkbox-label', for: 'pp-opt-symbol' }, [
        symbolCheckbox,
        createElement('span', {}, [`Include random symbol (${PASSPHRASE_SYMBOLS})`])
      ])
    ]),
    createElement('p', { className: 'muted' }, [
      `Locally bundled ${WORDLIST_METADATA.name} (${WORDLIST_METADATA.wordCount.toLocaleString()} words, ${WORDLIST_METADATA.license}).`
    ]),
    createElement('div', { className: 'stats-footer-split' }, [
      createElement('div', { className: 'stat-cell' }, [
        createElement('span', { className: 'stat-label' }, ['Entropy ', createInfoIcon()]),
        entropyTextEl
      ]),
      createElement('div', { className: 'stat-cell' }, [
        createElement('span', { className: 'stat-label' }, ['Length ', createInfoIcon()]),
        lengthTextEl
      ])
    ])
  ]);

  return {
    element,
    cleanup: clearSecretState
  };
}
