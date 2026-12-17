/**
 * Copies text to the system clipboard only in response to explicit user interaction.
 * Never claims the operating system clipboard can be securely erased afterwards.
 *
 * @param {string} text
 * @param {{ writeText?: (value: string) => Promise<void> } | undefined} [clipboardApi]
 * @param {boolean} [isSecureContext]
 * @returns {Promise<{
 *   ok: boolean,
 *   method: 'clipboard-api' | 'manual',
 *   reason?: 'empty-input' | 'insecure-context' | 'unavailable' | 'permission-denied' | 'error',
 *   message: string,
 *   allowManualFallback: boolean
 * }>}
 */
export async function copyToClipboard(
  text,
  clipboardApi = typeof navigator !== 'undefined' ? navigator.clipboard : undefined,
  isSecureContext = typeof globalThis.isSecureContext === 'boolean' ? globalThis.isSecureContext : true
) {
  if (typeof text !== 'string' || text.length === 0) {
    return {
      ok: false,
      method: 'manual',
      reason: 'empty-input',
      message: 'Nothing to copy. Generate a password or passphrase first.',
      allowManualFallback: false
    };
  }

  if (!isSecureContext) {
    return {
      ok: false,
      method: 'manual',
      reason: 'insecure-context',
      message: 'Clipboard API requires a secure context (HTTPS or localhost). Select and copy manually.',
      allowManualFallback: true
    };
  }

  if (!clipboardApi || typeof clipboardApi.writeText !== 'function') {
    return {
      ok: false,
      method: 'manual',
      reason: 'unavailable',
      message: 'Clipboard API is unavailable in this browser. Please select the output and copy manually.',
      allowManualFallback: true
    };
  }

  try {
    await clipboardApi.writeText(text);
    return {
      ok: true,
      method: 'clipboard-api',
      message: 'Copied to clipboard. Note: operating system clipboards are managed by your OS and cannot be securely erased by a web app.',
      allowManualFallback: true
    };
  } catch (error) {
    const errorName = error && typeof error === 'object' ? error.name : '';
    const isPermissionError = errorName === 'NotAllowedError' || errorName === 'SecurityError';

    return {
      ok: false,
      method: 'manual',
      reason: isPermissionError ? 'permission-denied' : 'error',
      message: isPermissionError
        ? 'Clipboard permission was denied by the browser. Select the output text and copy manually.'
        : 'Unable to access the clipboard automatically. Select the output text and copy manually.',
      allowManualFallback: true
    };
  }
}
