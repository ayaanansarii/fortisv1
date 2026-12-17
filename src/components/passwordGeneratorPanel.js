import { PASSWORD_LIMITS } from '../config/constants.js';
import { analyzeSecret } from '../core/analysis/analyzer.js';
import { AMBIGUOUS_CHARS, VISUALLY_CONFUSING_SYMBOLS } from '../core/password/charsets.js';
import { generatePassword } from '../core/password/generator.js';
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
 * Reference-matched Password Generator utility panel.
 * Preserves all cryptographic, rejection-sampling, exclusion, and privacy-clearing logic.
 */
export function createPasswordGeneratorPanel(deps = {}) {
  const prefs = loadPreferences();
  let currentOptions = {
    length: PASSWORD_LIMITS.DEFAULT_LENGTH,
    uppercase: true,
    lowercase: true,
    numbers: true,
    special: true,
    excludeAmbiguous: false,
    excludeConfusingSymbols: false,
    ...prefs.passwordOptions
  };

  if (
    !Number.isInteger(currentOptions.length) ||
    currentOptions.length < PASSWORD_LIMITS.MIN_LENGTH ||
    currentOptions.length > PASSWORD_LIMITS.MAX_LENGTH
  ) {
    currentOptions.length = PASSWORD_LIMITS.DEFAULT_LENGTH;
  }

  let currentSecret = '';
  let isVisible = false;

  const lengthRange = createElement('input', {
    id: 'pw-length-range',
    type: 'range',
    className: 'range-slider',
    min: PASSWORD_LIMITS.MIN_LENGTH,
    max: PASSWORD_LIMITS.MAX_LENGTH,
    step: 1,
    value: currentOptions.length,
    'aria-label': 'Password length slider'
  });

  const lengthNumber = createElement('input', {
    id: 'pw-length-number',
    type: 'number',
    className: 'numeric-badge-input',
    min: PASSWORD_LIMITS.MIN_LENGTH,
    max: PASSWORD_LIMITS.MAX_LENGTH,
    step: 1,
    value: currentOptions.length,
    'aria-label': 'Password length value'
  });

  const uppercaseCheckbox = createElement('input', {
    id: 'pw-opt-uppercase',
    type: 'checkbox',
    checked: currentOptions.uppercase
  });
  const lowercaseCheckbox = createElement('input', {
    id: 'pw-opt-lowercase',
    type: 'checkbox',
    checked: currentOptions.lowercase
  });
  const numbersCheckbox = createElement('input', {
    id: 'pw-opt-numbers',
    type: 'checkbox',
    checked: currentOptions.numbers
  });
  const specialCheckbox = createElement('input', {
    id: 'pw-opt-special',
    type: 'checkbox',
    checked: currentOptions.special
  });
  const ambiguousCheckbox = createElement('input', {
    id: 'pw-opt-ambiguous',
    type: 'checkbox',
    checked: currentOptions.excludeAmbiguous
  });
  const confusingCheckbox = createElement('input', {
    id: 'pw-opt-confusing',
    type: 'checkbox',
    checked: currentOptions.excludeConfusingSymbols
  });

  const secretInput = createElement('input', {
    id: 'pw-output',
    type: 'password',
    className: 'secret-input',
    readonly: true,
    autocomplete: 'off',
    autocorrect: 'off',
    autocapitalize: 'off',
    spellcheck: 'false',
    placeholder: 'Click Generate Password',
    'aria-label': 'Generated password'
  });

  const eyeIconSlot = createElement('span', { className: 'row', 'aria-hidden': 'true' }, [
    createEyeIcon(false)
  ]);

  const toggleVisibilityBtn = createElement(
    'button',
    {
      id: 'pw-toggle-btn',
      type: 'button',
      className: 'btn btn-compact btn-icon-only',
      'aria-label': 'Show password',
      'aria-pressed': 'false',
      title: 'Show password'
    },
    [eyeIconSlot]
  );

  const copyBtn = createElement(
    'button',
    {
      id: 'pw-copy-btn',
      type: 'button',
      className: 'btn btn-compact btn-icon-only',
      'aria-label': 'Copy password',
      title: 'Copy password'
    },
    [createCopyIcon()]
  );

  const regenerateBtn = createElement(
    'button',
    {
      id: 'pw-regenerate-btn',
      type: 'button',
      className: 'btn btn-compact btn-icon-only',
      'aria-label': 'Regenerate password',
      title: 'Regenerate password'
    },
    [createRefreshIcon()]
  );

  const clearBtn = createElement(
    'button',
    {
      id: 'pw-clear-btn',
      type: 'button',
      className: 'btn btn-compact btn-icon-only btn-danger',
      'aria-label': 'Clear password',
      title: 'Clear password'
    },
    [createClearIcon()]
  );

  const generateBtn = createElement(
    'button',
    {
      id: 'pw-generate-btn',
      type: 'button',
      className: 'btn btn-primary btn-compact'
    },
    ['Generate Password']
  );

  const errorBanner = createElement('div', {
    id: 'pw-error-banner',
    className: 'alert alert-error',
    role: 'alert',
    hidden: true
  });

  const statusBanner = createElement('div', {
    id: 'pw-status-banner',
    className: 'alert alert-info',
    'aria-live': 'polite',
    hidden: true
  });

  const singleFactorNotice = createElement('div', {
    id: 'pw-length-advisory',
    className: 'alert alert-info'
  });

  const segmentBars = [0, 1, 2, 3, 4].map(() =>
    createElement('div', { className: 'segment-bar' })
  );
  const strengthFillEl = createElement(
    'div',
    {
      id: 'pw-strength-fill',
      className: 'segment-meter',
      dataset: { level: 'none' },
      'aria-hidden': 'true'
    },
    segmentBars
  );

  const strengthLabelEl = createElement('span', { id: 'pw-strength-label', className: 'badge' }, [
    createShieldCheckIcon('ui-icon-sm'),
    'Not generated'
  ]);
  const entropyTextEl = createElement('span', { id: 'pw-entropy-text', className: 'stat-value' }, [
    '—'
  ]);
  const resistanceTextEl = createElement(
    'span',
    { id: 'pw-resistance-text', className: 'stat-value' },
    ['—']
  );

  function formatResistance(bits) {
    if (!bits || bits <= 0) return '—';
    const log10 = bits * Math.LOG10E;
    const exp = Math.floor(log10);
    const mantissa = Math.pow(10, log10 - exp).toFixed(2);
    return `~ ${mantissa} × 10^${exp} guesses`;
  }

  function setStrengthBadgeText(text) {
    strengthLabelEl.replaceChildren(createShieldCheckIcon('ui-icon-sm'), text);
  }

  function updateLengthAdvisory(length) {
    if (length < PASSWORD_LIMITS.RECOMMENDED_SINGLE_FACTOR_LENGTH) {
      singleFactorNotice.className = 'alert alert-warning';
      singleFactorNotice.textContent =
        `Advisory: ${length} chars is below the recommended ${PASSWORD_LIMITS.RECOMMENDED_SINGLE_FACTOR_LENGTH}+ characters for single-factor passwords.`;
    } else {
      singleFactorNotice.className = 'alert alert-info';
      singleFactorNotice.textContent =
        `Single-factor recommendation: ${PASSWORD_LIMITS.RECOMMENDED_SINGLE_FACTOR_LENGTH}+ characters (currently ${length}).`;
    }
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

  function syncOptionsFromInputs() {
    const parsedLength = Number(lengthNumber.value);
    currentOptions = {
      length: parsedLength,
      uppercase: uppercaseCheckbox.checked,
      lowercase: lowercaseCheckbox.checked,
      numbers: numbersCheckbox.checked,
      special: specialCheckbox.checked,
      excludeAmbiguous: ambiguousCheckbox.checked,
      excludeConfusingSymbols: confusingCheckbox.checked
    };
    savePreference('passwordOptions', currentOptions);
  }

  function resetStrengthDisplay() {
    setStrengthBadgeText('Not generated');
    entropyTextEl.textContent = '—';
    resistanceTextEl.textContent = '—';
    strengthFillEl.dataset.level = 'none';
  }

  function updateToggleIcon(visible) {
    eyeIconSlot.replaceChildren(createEyeIcon(visible));
    const text = visible ? 'Hide password' : 'Show password';
    toggleVisibilityBtn.setAttribute('aria-label', text);
    toggleVisibilityBtn.setAttribute('title', text);
    toggleVisibilityBtn.setAttribute('aria-pressed', String(visible));
  }

  function clearSecretState() {
    currentSecret = '';
    secretInput.value = '';
    isVisible = false;
    secretInput.type = 'password';
    updateToggleIcon(false);
    resetStrengthDisplay();
    clearStatus();
    clearError();
  }

  function runGeneration() {
    clearError();
    clearStatus();
    syncOptionsFromInputs();

    try {
      const result = generatePassword(currentOptions, deps.cryptoProvider);
      currentSecret = result.password;
      secretInput.value = result.password;

      const analysis = analyzeSecret(result.password, {
        knownEntropyBits: result.entropy.exactBits
      });

      setStrengthBadgeText(analysis.strength.label);
      entropyTextEl.textContent = `${result.entropy.exactBits} bits`;
      resistanceTextEl.textContent = formatResistance(result.entropy.exactBits);
      strengthFillEl.dataset.level = analysis.strength.level;
    } catch (error) {
      clearSecretState();
      showError(error instanceof Error ? error.message : 'Unable to generate password.');
    }
  }

  lengthRange.addEventListener('input', () => {
    lengthNumber.value = lengthRange.value;
    updateLengthAdvisory(Number(lengthRange.value));
    syncOptionsFromInputs();
  });

  lengthNumber.addEventListener('input', () => {
    const val = Number(lengthNumber.value);
    if (
      Number.isInteger(val) &&
      val >= PASSWORD_LIMITS.MIN_LENGTH &&
      val <= PASSWORD_LIMITS.MAX_LENGTH
    ) {
      lengthRange.value = String(val);
      updateLengthAdvisory(val);
      clearError();
    }
    syncOptionsFromInputs();
  });

  for (const checkbox of [
    uppercaseCheckbox,
    lowercaseCheckbox,
    numbersCheckbox,
    specialCheckbox,
    ambiguousCheckbox,
    confusingCheckbox
  ]) {
    checkbox.addEventListener('change', () => {
      clearError();
      syncOptionsFromInputs();
    });
  }

  generateBtn.addEventListener('click', runGeneration);
  regenerateBtn.addEventListener('click', runGeneration);

  toggleVisibilityBtn.addEventListener('click', () => {
    isVisible = !isVisible;
    secretInput.type = isVisible ? 'text' : 'password';
    updateToggleIcon(isVisible);
  });

  copyBtn.addEventListener('click', async () => {
    const result = await copyToClipboard(currentSecret, deps.clipboardApi);
    if (result.ok) {
      showStatus(result.message, 'success');
    } else {
      showStatus(result.message, 'warning');
      if (result.allowManualFallback && currentSecret) {
        if (!isVisible) {
          isVisible = true;
          secretInput.type = 'text';
          updateToggleIcon(true);
        }
        secretInput.focus();
        secretInput.select();
      }
    }
  });

  clearBtn.addEventListener('click', () => {
    clearSecretState();
    showStatus('Password cleared from application memory and display.', 'info');
  });

  updateLengthAdvisory(currentOptions.length);

  const element = createElement('section', { className: 'stack', 'aria-labelledby': 'pw-heading' }, [
    createElement('h2', { id: 'pw-heading', className: 'visually-hidden' }, [
      'Password Generator Controls'
    ]),
    errorBanner,
    createElement('div', { className: 'output-bar' }, [
      secretInput,
      toggleVisibilityBtn,
      copyBtn,
      regenerateBtn,
      clearBtn
    ]),
    createElement('div', { className: 'strength-strip' }, [
      createElement('span', { className: 'strength-strip-label' }, ['Strength']),
      strengthFillEl,
      strengthLabelEl
    ]),
    statusBanner,
    createElement('div', { className: 'length-control-row' }, [
      createElement('label', { for: 'pw-length-number' }, ['Length']),
      lengthNumber,
      lengthRange,
      createElement('span', { className: 'muted' }, [
        `${PASSWORD_LIMITS.MIN_LENGTH} – ${PASSWORD_LIMITS.MAX_LENGTH}`
      ]),
      generateBtn
    ]),
    createElement('div', { className: 'stack' }, [
      createElement('span', { className: 'muted' }, ['Include Characters']),
      createElement('div', { className: 'chip-grid' }, [
        createElement('label', { className: 'chip-checkbox', for: 'pw-opt-uppercase' }, [
          uppercaseCheckbox,
          createElement('span', {}, ['A – Z'])
        ]),
        createElement('label', { className: 'chip-checkbox', for: 'pw-opt-lowercase' }, [
          lowercaseCheckbox,
          createElement('span', {}, ['a – z'])
        ]),
        createElement('label', { className: 'chip-checkbox', for: 'pw-opt-numbers' }, [
          numbersCheckbox,
          createElement('span', {}, ['0 – 9'])
        ]),
        createElement('label', { className: 'chip-checkbox', for: 'pw-opt-special' }, [
          specialCheckbox,
          createElement('span', {}, ['! @ # $'])
        ])
      ])
    ]),
    createElement('details', { className: 'fieldset' }, [
      createElement('summary', {}, ['Readability exclusions & privacy notes']),
      createElement('div', { className: 'stack details-body' }, [
        createElement('div', { className: 'control-grid' }, [
          createElement('label', { className: 'checkbox-label', for: 'pw-opt-ambiguous' }, [
            ambiguousCheckbox,
            createElement('span', {}, [`Exclude ambiguous (${AMBIGUOUS_CHARS})`])
          ]),
          createElement('label', { className: 'checkbox-label', for: 'pw-opt-confusing' }, [
            confusingCheckbox,
            createElement('span', {}, [
              `Exclude confusing symbols (${VISUALLY_CONFUSING_SYMBOLS})`
            ])
          ])
        ]),
        singleFactorNotice,
        createElement('p', { className: 'muted' }, [
          'Privacy note: Clearing or leaving removes application references. JavaScript does not expose physical RAM erasure.'
        ])
      ])
    ]),
    createElement('div', { className: 'stats-footer-split' }, [
      createElement('div', { className: 'stat-cell' }, [
        createElement('span', { className: 'stat-label' }, ['Entropy ', createInfoIcon()]),
        entropyTextEl
      ]),
      createElement('div', { className: 'stat-cell' }, [
        createElement('span', { className: 'stat-label' }, [
          'Est. Resistance ',
          createInfoIcon()
        ]),
        resistanceTextEl
      ])
    ])
  ]);

  return {
    element,
    cleanup: clearSecretState
  };
}
