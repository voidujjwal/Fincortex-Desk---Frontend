'use client';

import { useEffect, useRef, useState, memo } from 'react';
import { GlassCard } from '@/components/shared/glass-card';
import { Skeleton } from '@/components/ui/skeleton';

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
}: {
  ticker: string;
  market?: string;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);

  const symbol = (MARKET_SYMBOLS[market] || MARKET_SYMBOLS.US)(ticker);
  const pageUrl = (MARKET_PAGES[market] || MARKET_PAGES.US)(ticker);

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
      theme: 'dark',
      timezone: 'Etc/UTC',
      backgroundColor: 'rgba(21, 34, 42, 1)',
      gridColor: 'rgba(143, 163, 171, 0.08)',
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
  }, [symbol]);

  return (
    <GlassCard className="overflow-hidden rounded-2xl p-0">
      <div className="flex items-center justify-between px-4 pt-4 md:px-5">
        <div className="flex items-baseline gap-2">
          <span className="font-mono text-base font-bold tracking-tight">{ticker}</span>
          <span className="rounded-md border border-border/60 bg-muted/40 px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
            {market}
          </span>
          <span className="hidden text-xs text-muted-foreground sm:inline">
            — last researched stock
          </span>
        </div>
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

        <div ref={container} style={{ height: 380, width: '100%' }} />
        <div className="pt-1.5">
          <span className="text-xs text-muted-foreground/70">
            <a href={pageUrl} rel="noopener nofollow" target="_blank">
              {ticker} stock chart
            </a>
          </span>
          <span className="text-xs text-muted-foreground/40"> by TradingView</span>
        </div>
      </div>
    </GlassCard>
  );
});
