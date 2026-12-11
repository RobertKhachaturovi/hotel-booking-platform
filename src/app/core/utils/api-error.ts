import { HttpErrorResponse } from '@angular/common/http';
import { TimeoutError } from 'rxjs';
import { API_REQUEST_TIMEOUT_MS } from '../constants/api.constants';

function stripHtmlMessage(body: string): string {
  const text = body.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return text.length > 200 ? `${text.slice(0, 200)}…` : text;
}

export function formatApiError(error: unknown, fallback = 'Something went wrong.'): string {
  if (error instanceof TimeoutError) {
    const seconds = API_REQUEST_TIMEOUT_MS / 1000;
    return `The request timed out after ${seconds} seconds. The API may be slow or unavailable — try again.`;
  }

  if (error instanceof HttpErrorResponse) {
    if (
      error.status === 200 &&
      (error.message?.includes('Http failure during parsing') ||
        error.message?.includes('Unexpected token'))
    ) {
      return (
        'The server responded with plain text instead of JSON. If this was a booking request, ' +
        'open My Bookings to confirm — the API often returns a success message as text.'
      );
    }

    if (typeof error.error === 'string' && error.error.trim()) {
      const trimmed = error.error.trim();
      if (trimmed.startsWith('<')) {
        if (trimmed.includes('504')) {
          return 'The server gateway timed out (504). The API took too long to respond.';
        }
        if (trimmed.includes('502')) {
          return 'Bad gateway (502). The API upstream is unavailable.';
        }
        return stripHtmlMessage(trimmed) || `Request failed (${error.status}).`;
      }
      return trimmed;
    }

    if (error.status === 504) {
      return 'The server gateway timed out (504). The API took too long to respond.';
    }
    if (error.status === 502) {
      return 'Bad gateway (502). The API upstream is unavailable.';
    }
    if (error.status === 0) {
      return (
        'No HTTP response was received (status 0). This is not always a local network issue — ' +
        'it can mean the browser blocked the response (CORS), the connection was interrupted, ' +
        'or the request was aborted before completion.'
      );
    }
    if (error.status >= 500) {
      return `Server error (${error.status}). ${error.statusText || 'Please try again later.'}`;
    }
    if (error.status >= 400) {
      return `Request rejected (${error.status}). ${error.statusText || 'Check your input and try again.'}`;
    }
    return error.message || `Request failed (${error.status}).`;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}
