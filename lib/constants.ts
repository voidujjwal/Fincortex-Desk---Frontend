import type { AgentKey, Decision, Market, RiskLevel } from './types';

export const APP_NAME = 'FinCortex Desk';
export const APP_TAGLINE = 'AI Multi-Agent Trading Research Platform';

export const MARKETS: { value: Market; label: string; symbol: string }[] = [
  { value: 'US', label: 'US Equities', symbol: 'NYSE/NASDAQ' },
  { value: 'India', label: 'Indian Markets', symbol: 'NSE/BSE' },
  { value: 'Crypto', label: 'Cryptocurrency', symbol: 'BTC/ETH' },
  { value: 'Forex', label: 'Foreign Exchange', symbol: 'FX' },
];

export const HORIZONS = [
  { value: 'Intraday', label: 'Intraday', description: 'Same-day positions' },
  { value: 'Swing', label: 'Swing', description: 'Days to weeks' },
  { value: 'Long Term', label: 'Long Term', description: 'Months to years' },
] as const;

export const AGENT_CONFIG: Record<
  AgentKey,
  { label: string; icon: string; color: string; description: string }
> = {
  technical: {
    label: 'Technical Analyst',
    icon: 'CandlestickChart',
    color: 'chart-1',
    description: 'Price action, indicators, and chart patterns',
  },
  fundamental: {
    label: 'Fundamental Analyst',
    icon: 'Landmark',
    color: 'chart-2',
    description: 'Earnings, valuation, and financial health',
  },
  news: {
    label: 'News Analyst',
    icon: 'Newspaper',
    color: 'chart-3',
    description: 'Headlines, press releases, and events',
  },
  social: {
    label: 'Social Analyst',
    icon: 'MessagesSquare',
    color: 'chart-4',
    description: 'Reddit, X, and social sentiment trends',
  },
  sentiment: {
    label: 'Sentiment Analyst',
    icon: 'Gauge',
    color: 'chart-5',
    description: 'Aggregate sentiment and fear/greed index',
  },
  debate_bull: {
    label: 'Bull Case',
    icon: 'TrendingUp',
    color: 'success',
    description: 'The optimistic investment argument',
  },
  debate_bear: {
    label: 'Bear Case',
    icon: 'TrendingDown',
    color: 'destructive',
    description: 'The pessimistic investment argument',
  },
  trader: {
    label: 'Trader Agent',
    icon: 'ArrowLeftRight',
    color: 'primary',
    description: 'Final trade recommendation',
  },
  risk_manager: {
    label: 'Risk Manager',
    icon: 'ShieldAlert',
    color: 'warning',
    description: 'Risk assessment and position sizing',
  },
};

export const ANALYST_AGENTS: AgentKey[] = [
  'technical',
  'fundamental',
  'news',
  'social',
];

export const MODEL_AGENTS: { key: AgentKey; label: string }[] = [
  { key: 'fundamental', label: 'Fundamental Analyst' },
  { key: 'technical', label: 'Technical Analyst' },
  { key: 'news', label: 'News Analyst' },
  { key: 'social', label: 'Social Analyst' },
  { key: 'sentiment', label: 'Sentiment Analyst' },
  { key: 'debate_bull', label: 'Debate (Bull)' },
  { key: 'debate_bear', label: 'Debate (Bear)' },
  { key: 'trader', label: 'Trader Agent' },
  { key: 'risk_manager', label: 'Risk Manager' },
];

export const DECISION_STYLES: Record<
  Decision,
  { bg: string; text: string; border: string; glow: string }
> = {
  BUY: {
    bg: 'bg-success/15',
    text: 'text-success',
    border: 'border-success/40',
    glow: 'shadow-[0_0_24px_-4px_hsl(var(--success)/0.5)]',
  },
  SELL: {
    bg: 'bg-destructive/15',
    text: 'text-destructive',
    border: 'border-destructive/40',
    glow: 'shadow-[0_0_24px_-4px_hsl(var(--destructive)/0.5)]',
  },
  HOLD: {
    bg: 'bg-warning/15',
    text: 'text-warning',
    border: 'border-warning/40',
    glow: 'shadow-[0_0_24px_-4px_hsl(var(--warning)/0.5)]',
  },
};

export const RISK_STYLES: Record<
  RiskLevel,
  { bg: string; text: string; border: string }
> = {
  Low: { bg: 'bg-success/15', text: 'text-success', border: 'border-success/40' },
  Medium: { bg: 'bg-warning/15', text: 'text-warning', border: 'border-warning/40' },
  High: { bg: 'bg-destructive/15', text: 'text-destructive', border: 'border-destructive/40' },
  Critical: { bg: 'bg-destructive/20', text: 'text-destructive', border: 'border-destructive/60' },
};

export const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: 'LayoutDashboard' },
  { href: '/new-analysis', label: 'New Research', icon: 'FilePlus2' },
  { href: '/history', label: 'History', icon: 'History' },
  { href: '/settings', label: 'Settings', icon: 'Settings' },
  { href: '/profile', label: 'Profile', icon: 'User' },
] as const;

export const KEYBOARD_SHORTCUTS = [
  { keys: ['g', 'd'], action: 'Go to Dashboard', href: '/dashboard' },
  { keys: ['g', 'n'], action: 'New Research', href: '/new-analysis' },
  { keys: ['g', 'h'], action: 'History', href: '/history' },
  { keys: ['g', 's'], action: 'Settings', href: '/settings' },
  { keys: ['g', 'p'], action: 'Profile', href: '/profile' },
  { keys: ['?'], action: 'Show shortcuts' },
  { keys: ['r'], action: 'Run analysis (on new analysis page)' },
  { keys: ['c'], action: 'Copy current verdict' },
];
