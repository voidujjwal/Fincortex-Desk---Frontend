import type { Market } from './types';

/** One rule for tickers everywhere a user can type one. */
export const TICKER_MAX = 20;
export const TICKER_RE = /^[A-Za-z0-9.\-^=]+$/;

/** null when the ticker is fine, else what to fix. */
export function tickerProblem(raw: string): string | null {
  const t = raw.trim();
  if (!t) return 'Enter a ticker, e.g. AAPL or RELIANCE.NS';
  if (t.length > TICKER_MAX) return `Tickers are at most ${TICKER_MAX} characters`;
  if (!TICKER_RE.test(t)) return 'Use letters, numbers, dot or hyphen only';
  return null;
}

/** Tickers carry their exchange: RELIANCE.NS and TCS.BO trade in India. */
export function marketForTicker(ticker: string): Market | null {
  const t = ticker.trim().toUpperCase();
  if (t.endsWith('.NS') || t.endsWith('.BO')) return 'India';
  return null;
}

/** The bare symbol, without an exchange suffix (RELIANCE.NS -> RELIANCE). */
export function bareSymbol(ticker: string): string {
  return ticker.trim().toUpperCase().replace(/\.(NS|BO)$/, '');
}
