// Presentation-only market data utilities.
// Everything here is deterministic synthetic data seeded by ticker —
// no backend / API changes. Used by the dashboard hero chart, watchlist,
// and news feed.

export type Timeframe = '1D' | '1W' | '1M' | '3M' | '1Y';

export interface Candle {
  time: number; // unix seconds
  open: number;
  high: number;
  low: number;
  close: number;
}

export type Sentiment = 'Bullish' | 'Bearish' | 'Neutral';
export type Impact = 'High' | 'Medium' | 'Low';

export interface NewsItem {
  id: string;
  ticker: string;
  company: string;
  headline: string;
  summary: string;
  source: string;
  time: string; // ISO
  sentiment: Sentiment;
  impact: Impact;
  url?: string;
}

export interface WatchStock {
  ticker: string;
  company: string;
  market: string;
}

// ---------- seeded rng ----------

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- company metadata ----------

const COMPANY_NAMES: Record<string, string> = {
  AAPL: 'Apple Inc.',
  NVDA: 'NVIDIA Corp.',
  TSLA: 'Tesla Inc.',
  MSFT: 'Microsoft Corp.',
  AMZN: 'Amazon.com Inc.',
  GOOGL: 'Alphabet Inc.',
  GOOG: 'Alphabet Inc.',
  META: 'Meta Platforms Inc.',
  NFLX: 'Netflix Inc.',
  AMD: 'Advanced Micro Devices',
  INTC: 'Intel Corp.',
  ORCL: 'Oracle Corp.',
  CRM: 'Salesforce Inc.',
  ADBE: 'Adobe Inc.',
  PYPL: 'PayPal Holdings',
  DIS: 'Walt Disney Co.',
  COIN: 'Coinbase Global',
  SQ: 'Block Inc.',
  PLTR: 'Palantir Technologies',
  SHOP: 'Shopify Inc.',
  RBLX: 'Roblox Corp.',
  UBER: 'Uber Technologies',
  JPM: 'JPMorgan Chase & Co.',
  BAC: 'Bank of America',
  GS: 'Goldman Sachs Group',
  V: 'Visa Inc.',
  MA: 'Mastercard Inc.',
  KO: 'Coca-Cola Co.',
  PEP: 'PepsiCo Inc.',
  MCD: "McDonald's Corp.",
  NKE: 'Nike Inc.',
  RELIANCE: 'Reliance Industries',
  TCS: 'Tata Consultancy Services',
  INFY: 'Infosys Ltd.',
  HDFCBANK: 'HDFC Bank Ltd.',
  ICICIBANK: 'ICICI Bank Ltd.',
  SBIN: 'State Bank of India',
  TATAMOTORS: 'Tata Motors Ltd.',
  TATASTEEL: 'Tata Steel Ltd.',
  WIPRO: 'Wipro Ltd.',
  BHARTIARTL: 'Bharti Airtel Ltd.',
  ITC: 'ITC Ltd.',
  LTI: 'LTI Mindtree Ltd.',
  BTC: 'Bitcoin',
  ETH: 'Ethereum',
  SOL: 'Solana',
  XRP: 'XRP',
  DOGE: 'Dogecoin',
  BNB: 'BNB',
  ADA: 'Cardano',
  DOT: 'Polkadot',
  'NIFTY 50': 'Nifty 50 Index',
  NIFTY: 'Nifty 50 Index',
  SENSEX: 'S&P BSE Sensex',
  SPX: 'S&P 500 Index',
  NDX: 'Nasdaq 100 Index',
  DJI: 'Dow Jones Industrial Average',
  '^NSEI': 'Nifty 50 Index',
};

export function getCompanyName(ticker: string): string {
  const t = ticker.toUpperCase();
  return COMPANY_NAMES[t] || `${t} Inc.`;
}

const BASE_PRICES: Record<string, number> = {
  AAPL: 232.4,
  NVDA: 178.9,
  TSLA: 311.2,
  MSFT: 498.7,
  AMZN: 228.4,
  GOOGL: 214.6,
  META: 655.3,
  NFLX: 1088.2,
  AMD: 196.4,
  INTC: 21.3,
  ORCL: 195.8,
  CRM: 372.5,
  PYPL: 88.6,
  DIS: 113.2,
  COIN: 412.9,
  PLTR: 152.7,
  SHOP: 141.8,
  UBER: 88.9,
  JPM: 272.1,
  V: 368.4,
  RELIANCE: 2964.5,
  TCS: 4123.0,
  INFY: 1896.4,
  HDFCBANK: 1742.8,
  ICICIBANK: 1324.6,
  TATAMOTORS: 1187.3,
  BHARTIARTL: 1645.2,
  ITC: 462.8,
  BTC: 97250,
  ETH: 3512,
  SOL: 214.6,
  'NIFTY 50': 24850,
  NIFTY: 24850,
  SPX: 6120.4,
  NDX: 22184.3,
};

export function getBasePrice(ticker: string): number {
  const t = ticker.toUpperCase();
  if (BASE_PRICES[t]) return BASE_PRICES[t];
  const rng = mulberry32(hashString(t));
  return Math.round((20 + rng() * 480) * 100) / 100;
}

export function formatPrice(value: number, ticker = ''): string {
  const t = ticker.toUpperCase();
  const decimals = t === 'BTC' || t === 'ETH' || value >= 1000 ? 0 : 2;
  return value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

// ---------- market status ----------

export function marketStatus(market: string): { open: boolean; label: string } {
  const now = new Date();
  const day = now.getUTCDay();
  const mins = now.getUTCHours() * 60 + now.getUTCMinutes();
  const m = market.toUpperCase();

  if (m === 'CRYPTO' || m === 'FOREX') {
    return { open: true, label: '24/7 Market' };
  }
  if (m === 'INDIA') {
    // IST 09:15–15:30 == UTC 03:45–10:00
    const open = day >= 1 && day <= 5 && mins >= 225 && mins <= 600;
    return { open, label: open ? 'Market Open' : 'Market Closed' };
  }
  // default: US equities — UTC 13:30–20:00
  const open = day >= 1 && day <= 5 && mins >= 810 && mins <= 1200;
  return { open, label: open ? 'Market Open' : 'Market Closed' };
}

// ---------- candle generation ----------

const TIMEFRAME_CONFIG: Record<Timeframe, { count: number; step: number; vol: number }> = {
  '1D': { count: 78, step: 300, vol: 0.0012 }, // 5m bars
  '1W': { count: 35, step: 3600, vol: 0.0018 }, // 1h bars
  '1M': { count: 22, step: 86400, vol: 0.005 }, // daily
  '3M': { count: 66, step: 86400, vol: 0.0065 }, // daily
  '1Y': { count: 252, step: 86400, vol: 0.007 }, // daily
};

export function generateCandles(ticker: string, timeframe: Timeframe): Candle[] {
  const t = ticker.toUpperCase();
  const cfg = TIMEFRAME_CONFIG[timeframe];
  const rng = mulberry32(hashString(`${t}:${timeframe}:candles`));
  const base = getBasePrice(t);
  const drift = (rng() - 0.48) * cfg.vol; // slight directional bias per series

  const end = Math.floor(Date.now() / 1000);
  const candles: Candle[] = [];
  let prevClose = base * (1 + (rng() - 0.5) * 0.08);

  for (let i = cfg.count - 1; i >= 0; i--) {
    const time = end - i * cfg.step;
    const move = drift + (rng() - 0.5) * 2 * cfg.vol;
    const open = prevClose;
    const close = open * (1 + move);
    const wick = cfg.vol * (0.4 + rng() * 0.9);
    const high = Math.max(open, close) * (1 + wick * 0.6);
    const low = Math.min(open, close) * (1 - wick * 0.6);
    candles.push({
      time,
      open: round2(open),
      high: round2(high),
      low: round2(low),
      close: round2(close),
    });
    prevClose = close;
  }
  return candles;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function getPriceSnapshot(ticker: string, timeframe: Timeframe = '1D') {
  const candles = generateCandles(ticker, timeframe);
  const last = candles[candles.length - 1];
  const prev = candles[Math.max(0, candles.length - 2)];
  const change = last.close - prev.close;
  const changePct = (change / prev.close) * 100;
  return {
    price: last.close,
    change,
    changePct,
    open: last.open,
    high: last.high,
    low: last.low,
    close: last.close,
    candles,
  };
}

// ---------- logo gradients ----------

const GRADIENTS = [
  'from-sky-500 to-blue-600',
  'from-emerald-500 to-teal-600',
  'from-amber-500 to-orange-600',
  'from-violet-500 to-purple-600',
  'from-rose-500 to-pink-600',
  'from-cyan-500 to-sky-600',
  'from-lime-500 to-emerald-600',
  'from-fuchsia-500 to-violet-600',
];

export function getLogoGradient(ticker: string): string {
  const rng = mulberry32(hashString(ticker.toUpperCase()));
  return GRADIENTS[Math.floor(rng() * GRADIENTS.length)];
}

// ---------- news generation ----------

export interface NewsEntity {
  ticker: string;
  company: string;
  decision?: 'BUY' | 'SELL' | 'HOLD' | null;
}

const NEWS_SOURCES = [
  'Reuters',
  'Bloomberg',
  'CNBC',
  'Financial Times',
  'Barron\'s',
  'MarketWatch',
  'The Economic Times',
  'Mint',
  'TechCrunch',
  'The Wall Street Journal',
];

const BULLISH_HEADLINES = [
  '{company} ({ticker}) beats quarterly estimates, raises full-year guidance',
  '{ticker} surges as analysts lift price targets after strong results',
  '{company} announces new buyback program worth billions',
  '{ticker} hits fresh 52-week high on record revenue growth',
  '{company} wins major new contract, expands market share',
  'Institutional investors pile into {ticker} ahead of key catalysts',
  '{company} unveils AI-powered roadmap, sends {ticker} higher',
];

const BEARISH_HEADLINES = [
  '{company} ({ticker}) misses estimates, cuts outlook for the year',
  '{ticker} falls as multiple analysts downgrade the stock',
  '{company} faces regulatory probe — shares slide',
  '{ticker} drops on slowing growth and margin pressure',
  '{company} warns of headwinds in core business',
  'Short interest in {ticker} climbs to multi-year high',
  '{company} loses key customer, {ticker} under pressure',
];

const NEUTRAL_HEADLINES = [
  '{company} ({ticker}) holds annual meeting — no major announcements',
  '{ticker} trading flat as markets await earnings next week',
  '{company} announces leadership reshuffle, investors watch closely',
  '{ticker} range-bound as analysts debate valuation',
  '{company} files new patents — limited immediate impact',
  'Options market shows elevated activity in {ticker}',
  '{company} publishes sustainability report, {ticker} unchanged',
];

const SUMMARIES = [
  'The move comes as the company continues to execute on its long-term strategy, with management emphasizing operational discipline and shareholder returns.',
  'Analysts pointed to improving fundamentals and a supportive macro backdrop, while cautioning that valuations leave little room for error.',
  'Market participants are closely watching how this development reshapes the competitive landscape in the coming quarters.',
  'Trading volumes were above average, suggesting conviction behind the move rather than passive index flow.',
  'The company declined to comment on the specifics, but insiders describe a measured, deliberate approach to growth.',
];

function pick<T>(rng: () => number, arr: T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

function minutesAgoISO(minutes: number): string {
  return new Date(Date.now() - minutes * 60000).toISOString();
}

export function generateNews(entities: NewsEntity[], count = 9): NewsItem[] {
  const items: NewsItem[] = [];
  for (let i = 0; i < count; i++) {
    const entity = entities[i % entities.length];
    const rng = mulberry32(hashString(`${entity.ticker}:news:${i}`));
    const sentimentRoll = rng();

    let sentiment: Sentiment = 'Neutral';
    if (entity.decision === 'BUY') sentiment = sentimentRoll < 0.55 ? 'Bullish' : sentimentRoll < 0.75 ? 'Neutral' : 'Bearish';
    else if (entity.decision === 'SELL') sentiment = sentimentRoll < 0.5 ? 'Bearish' : sentimentRoll < 0.72 ? 'Neutral' : 'Bullish';
    else sentiment = sentimentRoll < 0.34 ? 'Bullish' : sentimentRoll < 0.68 ? 'Neutral' : 'Bearish';

    const impactRoll = rng();
    const impact: Impact = impactRoll < 0.3 ? 'High' : impactRoll < 0.75 ? 'Medium' : 'Low';

    const headlinePool =
      sentiment === 'Bullish' ? BULLISH_HEADLINES : sentiment === 'Bearish' ? BEARISH_HEADLINES : NEUTRAL_HEADLINES;

    const headline = pick(rng, headlinePool)
      .replaceAll('{ticker}', entity.ticker)
      .replaceAll('{company}', entity.company);

    items.push({
      id: `${entity.ticker}-news-${i}`,
      ticker: entity.ticker,
      company: entity.company,
      headline,
      summary: pick(rng, SUMMARIES),
      source: pick(rng, NEWS_SOURCES),
      time: minutesAgoISO(35 + Math.floor(rng() * 60 * 24 * 3)),
      sentiment,
      impact,
    });
  }
  return items;
}
