import { HttpErrorResponse } from '@angular/common/http';
import { describe, expect, it } from 'vitest';
import { TimeoutError } from 'rxjs';
import { formatApiError } from './api-error';

describe('formatApiError', () => {
  it('formats TimeoutError with configured seconds', () => {
    const message = formatApiError(new TimeoutError());
    expect(message).toContain('timed out after 30 seconds');
  });

  it('formats 504 gateway timeout', () => {
    const message = formatApiError(new HttpErrorResponse({ status: 504, statusText: 'Gateway Timeout' }));
    expect(message).toContain('504');
  });

  it('formats status 0 with CORS-oriented guidance', () => {
    const message = formatApiError(new HttpErrorResponse({ status: 0, statusText: 'Unknown Error' }));
    expect(message).toContain('status 0');
  });

  it('returns plain-text API body when present', () => {
    const message = formatApiError(
      new HttpErrorResponse({ status: 400, error: 'Invalid room id' }),
    );
    expect(message).toBe('Invalid room id');
  });

  it('uses fallback for unknown values', () => {
    expect(formatApiError(null, 'fallback')).toBe('fallback');
  });
});
