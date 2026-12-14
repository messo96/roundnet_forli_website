import { useSyncExternalStore } from 'react';

export type CookieConsent = 'all' | 'necessary' | null;

const STORAGE_KEY = 'rf_cookie_consent_v1';
export const OPEN_COOKIE_SETTINGS_EVENT = 'rf:cookie-settings-open';

const listeners = new Set<() => void>();

function readConsent(): CookieConsent {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'all' || value === 'necessary' ? value : null;
  } catch {
    return null;
  }
}

let snapshot: CookieConsent = readConsent();

export function setCookieConsent(value: Exclude<CookieConsent, null>): void {
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // storage non disponibile: il consenso vale solo per la sessione corrente
  }
  snapshot = value;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/**
 * Restituisce il consenso corrente. Eventuali servizi facoltativi futuri
 * (es. widget Instagram, mappe, analytics) devono essere caricati solo
 * quando il valore è `'all'`.
 */
export function useCookieConsent(): CookieConsent {
  return useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => null,
  );
}

export function openCookieSettings(): void {
  window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT));
}
