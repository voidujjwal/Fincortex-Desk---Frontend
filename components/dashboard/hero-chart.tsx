'use client';

import { useEffect, useRef, useState, memo } from 'react';
import { useTheme } from 'next-themes';
import { GlassCard } from '@/components/shared/glass-card';
import { Skeleton } from '@/components/ui/skeleton';
import { DECISION_STYLES } from '@/lib/constants';
import { bareSymbol } from '@/lib/ticker';
import type { Decision } from '@/lib/types';
import { cn } from '@/lib/utils';

// TradingView symbol prefixes per market
const MARKET_SYMBOLS: Record<string, (t: string) => string> = {
  US: (t) => `NASDAQ:${t}`,
  India: (t) => `NSE:${t}`,
  Crypto: (t) => `BINANCE:${t}USDT`,
  Forex: (t) => `FX:${t}`,
};

const MARKET_PAGES: Record<string, (t: string) => string> = {
  US: (t) => `https://www.tradingview.com/symbols/NASDAQ-${t}/`,
  India: (t) => `https://www.tradingview.com/symbols/NSE-${t}/`,
  Crypto: (t) => `https://www.tradingview.com/symbols/${t}USDT/`,
  Forex: (t) => `https://www.tradingview.com/symbols/${t}/`,
};

export const HeroChart = memo(function HeroChart({
  ticker,
  market = 'US',
  decision,
  confidence,
  calledAt,
  href,
}: {
  ticker: string;
  market?: string;
  /** The desk's latest call on this ticker, shown against the price. */
  decision?: Decision | null;
  confidence?: number | null;
  calledAt?: string;
  href?: string;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme !== 'light';

  const bare = bareSymbol(ticker);
  const symbol = (MARKET_SYMBOLS[market] || MARKET_SYMBOLS.US)(bare);
  const pageUrl = (MARKET_PAGES[market] || MARKET_PAGES.US)(bare);
  const style = decision ? DECISION_STYLES[decision] : null;

  // TradingView fully owns the container div — React must never render
  // children inside it (mixing reconciliation + innerHTML causes crashes).
  useEffect(() => {
    const el = container.current;
    if (!el) return;

    setLoaded(false);
    el.innerHTML = '';

    const widgetDiv = document.createElement('div');
    widgetDiv.className = 'tradingview-widget-container__widget';
    widgetDiv.style.cssText = 'height: 100%; width: 100%;';
    el.appendChild(widgetDiv);

    const script = document.createElement('script');
    script.src =
      'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
    script.type = 'text/javascript';
    script.async = true;
    script.innerHTML = JSON.stringify({
      allow_symbol_change: true,
      calendar: false,
      details: true,
      hide_side_toolbar: true,
      hide_top_toolbar: true,
      hide_legend: false,
      hide_volume: false,
      hotlist: true,
      interval: 'D',
      locale: 'en',
      save_image: true,
      style: '1',
      symbol,
      theme: dark ? 'dark' : 'light',
      timezone: 'Etc/UTC',
      backgroundColor: dark ? 'rgba(21, 34, 42, 1)' : 'rgba(255, 255, 255, 1)',
      gridColor: dark ? 'rgba(143, 163, 171, 0.08)' : 'rgba(91, 107, 115, 0.1)',
      watchlist: [],
      withdateranges: false,
      compareSymbols: [],
      show_popup_button: true,
      popup_height: '650',
      popup_width: '1000',
      studies: [],
      autosize: true,
    });
    script.onload = () => setLoaded(true);
    widgetDiv.appendChild(script);

    return () => {
      el.innerHTML = '';
    };
  }, [symbol, dark]);

  return (
    <GlassCard className="overflow-hidden rounded-2xl p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-4 md:px-5">
        <div>
          <h2 className="text-base font-semibold">{ticker} since the desk&rsquo;s call</h2>
          <p className="text-xs text-muted-foreground">{market} · your most recently researched stock</p>
        </div>
        {decision && style && (
          <a
            href={href}
            className={cn(
              'flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition-colors hover:brightness-125 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              style.bg,
              style.border
            )}
          >
            <span className={cn('font-semibold', style.text)}>
              {decision.charAt(0) + decision.slice(1).toLowerCase()}
              {confidence != null && ` ${confidence}%`}
            </span>
            {calledAt && (
              <span className="text-xs text-muted-foreground">
                called {new Date(calledAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
            )}
          </a>
        )}
      </div>

      <div className="relative px-3 pb-3 pt-2 md:px-4">
        {!loaded && (
          <div className="pointer-events-none absolute inset-x-3 bottom-8 top-2 flex flex-col justify-end gap-2 p-4 md:inset-x-4 md:top-3">
            <Skeleton className="h-1.5 w-full" />
            <Skeleton className="h-1.5 w-full" />
            <Skeleton className="h-1.5 w-3/4" />
            <Skeleton className="h-1.5 w-full" />
            <Skeleton className="h-1.5 w-2/3" />
          </div>
        )}

        <div ref={container} className="h-[220px] w-full md:h-[300px]" />
        {/* TradingView's free widget terms require this attribution link. */}
        <p className="pt-1.5 text-xs text-muted-foreground">
          <a href={pageUrl} rel="noopener nofollow" target="_blank" className="underline-offset-2 hover:underline">
            {ticker} stock chart
          </a>{' '}
          by TradingView
        </p>
      </div>
    </GlassCard>
  );
});
