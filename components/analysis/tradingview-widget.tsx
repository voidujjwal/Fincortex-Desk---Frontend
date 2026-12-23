'use client';

import { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

const INTERVALS = [
  { value: '1', label: '1m' },
  { value: '5', label: '5m' },
  { value: '15', label: '15m' },
  { value: '60', label: '1H' },
  { value: '240', label: '4H' },
  { value: 'D', label: '1D' },
  { value: 'W', label: '1W' },
];

const MARKET_SYMBOLS: Record<string, (t: string) => string> = {
  US: (t) => t,
  India: (t) => `NSE:${t}`,
  Crypto: (t) => `BINANCE:${t}USDT`,
  Forex: (t) => `FX:${t}`,
};

export function TradingViewWidget({
  ticker,
  market = 'US',
  minHeight = 320,
  className,
}: {
  ticker: string;
  market?: string;
  minHeight?: number;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [interval, setInterval_] = useState('D');
  const [fullscreen, setFullscreen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const symbol = (MARKET_SYMBOLS[market] || MARKET_SYMBOLS.US)(ticker);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    setLoaded(false);

    // TradingView fully owns this div — we manipulate it imperatively only
    container.innerHTML =
      '<div class="tradingview-widget-container__widget" style="height:100%;width:100%"></div>';

    const script = document.createElement('script');
    script.src =
      'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
    script.async = true;
    script.type = 'text/javascript';
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol,
      interval,
      timezone: 'Etc/UTC',
      theme: 'dark',
      style: '1',
      locale: 'en',
      enable_publishing: false,
      hide_side_toolbar: false,
      allow_symbol_change: false,
      calendar: false,
      studies: ['STD;RSI', 'STD;MACD'],
      support_host: 'about:blank',
    });

    const widgetDiv = container.querySelector('.tradingview-widget-container__widget');
    widgetDiv?.appendChild(script);
    script.onload = () => setLoaded(true);

    return () => {
      // Clear imperatively — React must not touch this div's children
      if (container) container.innerHTML = '';
    };
  }, [symbol, interval]);

  return (
    <div
      className={cn(
        'flex flex-col overflow-hidden rounded-xl border border-border/60 bg-card',
        fullscreen && 'fixed inset-0 z-50 rounded-none',
        className
      )}
    >
      {/* header */}
      <div className="flex items-center justify-between border-b border-border/60 px-3 py-2">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-semibold font-mono">{ticker}</span>
          <span className="text-xs text-muted-foreground">{market}</span>
        </div>
        <div className="flex items-center gap-2">
          <Select value={interval} onValueChange={setInterval_}>
            <SelectTrigger aria-label="Chart interval" className="h-8 w-[72px] border-border/60 bg-muted/30 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {INTERVALS.map((iv) => (
                <SelectItem key={iv.value} value={iv.value}>
                  {iv.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setFullscreen((f) => !f)}
            aria-label={fullscreen ? 'Exit full screen chart' : 'Full screen chart'}
          >
            {fullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      {/* chart area
          KEY FIX: the loading overlay is a SIBLING of the TradingView container,
          NOT a child. React must never render children inside `containerRef` div
          because TradingView imperatively owns those DOM nodes. Mixing React
          rendering and direct innerHTML manipulation on the same node causes the
          "removeChild: node is not a child" crash. */}
      <div className="relative flex-1" style={{ minHeight }}>
        {/* React renders nothing inside this div — TradingView owns it exclusively */}
        <div ref={containerRef} style={{ height: '100%', width: '100%' }} />

        {/* Overlay is absolutely positioned as a sibling — React owns it cleanly */}
        {!loaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-card pointer-events-none">
            <div className="flex flex-col items-center gap-2 text-muted-foreground">
              <BarChart3 className="h-6 w-6 animate-pulse" />
              <span className="text-xs">Loading chart…</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
