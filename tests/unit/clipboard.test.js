import { describe, expect, it, vi } from 'vitest';
import { copyToClipboard } from '../../src/utils/clipboard.js';

describe('utils/clipboard', () => {
  it('succeeds when Clipboard API writeText resolves in a secure context', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const result = await copyToClipboard('secret-value', { writeText }, true);

    expect(writeText).toHaveBeenCalledWith('secret-value');
    expect(result.ok).toBe(true);
    expect(result.method).toBe('clipboard-api');
  });

  it('fails gracefully on empty input without manual fallback', async () => {
    const result = await copyToClipboard('', { writeText: vi.fn() }, true);
    expect(result.ok).toBe(false);
    expect(result.reason).toBe('empty-input');
    expect(result.allowManualFallback).toBe(false);
  });

  it('handles insecure contexts and missing Clipboard API with manual fallback', async () => {
    const insecure = await copyToClipboard('abc', { writeText: vi.fn() }, false);
    expect(insecure.ok).toBe(false);
    expect(insecure.reason).toBe('insecure-context');
    expect(insecure.allowManualFallback).toBe(true);

    const unavailable = await copyToClipboard('abc', undefined, true);
    expect(unavailable.ok).toBe(false);
    expect(unavailable.reason).toBe('unavailable');
    expect(unavailable.allowManualFallback).toBe(true);
  });

  it('handles browser permission denial (NotAllowedError / SecurityError) gracefully', async () => {
    const err = new Error('Permission denied');
    err.name = 'NotAllowedError';
    const writeText = vi.fn().mockRejectedValue(err);

    const result = await copyToClipboard('abc', { writeText }, true);
    expect(result.ok).toBe(false);
    expect(result.reason).toBe('permission-denied');
    expect(result.allowManualFallback).toBe(true);
  });
});
