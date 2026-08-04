'use client';

import { createElement, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

// TradingView Mini Chart — official <tv-mini-chart> web component.
//
// NOTE: TradingView's widget datafeed only renders certain exchanges
// (US, Crypto — plus delayed free data). Exchange-restricted symbols
// (NSE/LSE — e.g. NSE:RELIANCE) show "Permission denied, visit TradingView
// instead" and cannot be fixed from the embed side. Use the watchlist
// panel's supported-market guard before rendering this component.
let scriptInjected = false;
function ensureScript(): void {
  if (scriptInjected || typeof document === 'undefined') return;
  scriptInjected = true;
  const s = document.createElement('script');
  s.type = 'module';
  s.async = true;
  s.src = 'https://widgets.tradingview-widget.com/w/en/tv-mini-chart.js';
  document.head.appendChild(s);
}

export function TradingViewMiniChart({
  symbol,
  lineChartType = 'Baseline',
  theme = 'dark',
  height = 168,
  className,
}: {
  symbol: string;
  lineChartType?: 'Area' | 'Baseline';
  theme?: 'dark' | 'light';
  height?: number;
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ensureScript();
  }, []);

  // The widget fills its CSS container (see TradingView web component
  // sizing docs) — the container must own the pixel height.
  return (
    <div
      ref={wrapRef}
      style={{ height }}
      className={cn('w-full overflow-hidden rounded-lg', className)}
    >
      {createElement('tv-mini-chart', {
        symbol,
        'line-chart-type': lineChartType,
        theme,
        width: '100%',
        height: '100%',
      })}
    </div>
  );
}
