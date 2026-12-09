'use client';

import { useState } from 'react';
import { useTheme } from 'next-themes';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Plus, ChevronDown, ChevronUp, ListPlus, X, ExternalLink, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { GlassCard } from '@/components/shared/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { TradingViewMiniChart } from '@/components/dashboard/tradingview-mini-chart';
import type { WatchStock } from '@/lib/market-data';
import type { Decision } from '@/lib/types';

export interface WatchDecision {
  decision: Decision;
  confidence: number | null;
  id: string;
}

// TradingView's mini chart only renders these markets — NSE/LSE and Forex
// symbols are denied by TradingView's datafeed ("Permission denied").
const SUPPORTED_MARKETS = ['US', 'Crypto'];

function toTvSymbol(ticker: string, market: string): string {
  const t = ticker.toUpperCase();
  const m = market.toLowerCase();
  if (m === 'crypto') return `BINANCE:${t}USDT`;
  return `NASDAQ:${t}`;
}

const VISIBLE_DEFAULT = 3;

export function WatchlistPanel({
  items,
  onSelect,
  onAdd,
  onRemove,
  decisions,
  className,
}: {
  items: WatchStock[];
  /** Latest desk call per ticker, to label each chart's link. */
  decisions?: Record<string, WatchDecision>;
  onSelect: (stock: WatchStock) => void;
  onAdd: (ticker: string, market: string) => void;
  onRemove: (ticker: string) => void;
  className?: string;
}) {
  const [showAll, setShowAll] = useState(false);
  const [tickerInput, setTickerInput] = useState('');
  const [marketInput, setMarketInput] = useState('US');
  const [dialogOpen, setDialogOpen] = useState(false);
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme !== 'light';

  const visible = showAll ? items : items.slice(0, VISIBLE_DEFAULT);

  function handleAdd() {
    const t = tickerInput.trim();
    if (!t) {
      toast.error('Enter a ticker');
      return;
    }
    onAdd(t, marketInput);
    setTickerInput('');
    setDialogOpen(false);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className={className}
    >
      <GlassCard className="flex h-full flex-col overflow-hidden rounded-2xl">
        {/* header */}
        <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
          <div className="flex items-center gap-2">
            <Star className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold">Watchlist</h2>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline" className="h-8 gap-1 text-xs">
                <Plus className="h-3.5 w-3.5" /> Add Stock
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add to Watchlist</DialogTitle>
                <DialogDescription>
                  Track a ticker with live TradingView mini charts. Only US and
                  Crypto symbols render — NSE (Indian) and Forex stocks are not
                  available in TradingView&apos;s mini chart widget.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="wl-ticker">Ticker</Label>
                  <Input
                    id="wl-ticker"
                    placeholder="e.g. AAPL, NVDA, MSFT, BTC, ETH"
                    className="font-mono uppercase"
                    value={tickerInput}
                    onChange={(e) => setTickerInput(e.target.value.toUpperCase())}
                    onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Market</Label>
                  <Select value={marketInput} onValueChange={setMarketInput}>
                    <SelectTrigger className="bg-muted/30">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="US">US</SelectItem>
                      <SelectItem value="Crypto">Crypto</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-[11px] leading-snug text-muted-foreground">
                    Supported by the mini chart: <span className="text-foreground">US, Crypto</span>.
                    Unsupported: <span className="text-destructive">India (NSE), Forex</span> — remove
                    any existing ones from your list.
                  </p>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleAdd} className="gap-1.5">
                  <Plus className="h-4 w-4" /> Add
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* list */}
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <ListPlus className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold">Your watchlist is empty.</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Add your first stock to track live charts here.
              </p>
            </div>
            <Button
              size="sm"
              onClick={() => {
                setTickerInput('AAPL');
                setDialogOpen(true);
              }}
            >
              <Plus className="mr-1.5 h-3.5 w-3.5" /> Add your first stock
            </Button>
          </div>
        ) : (
          <div className="scrollbar-thin flex-1 space-y-2.5 overflow-y-auto p-3">
            <AnimatePresence initial={false}>
              {visible.map((stock) => {
                const supported = SUPPORTED_MARKETS.includes(stock.market);
                return (
                  <motion.div
                    key={stock.ticker}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    className="group relative"
                  >
                    {supported ? (
                      <div className="overflow-hidden rounded-lg border border-border/60">
                        {/* The chart is TradingView's widget: clicking it opens TradingView, nothing else. */}
                        <TradingViewMiniChart
                          symbol={toTvSymbol(stock.ticker, stock.market)}
                          theme={dark ? 'dark' : 'light'}
                          height={168}
                          className="block rounded-none"
                        />
                        <button
                          type="button"
                          onClick={() => onSelect(stock)}
                          className="flex w-full items-center justify-between border-t border-border/60 px-3 py-2 text-left text-xs text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                        >
                          <span>
                            <span className="font-mono font-semibold text-foreground">{stock.ticker}</span>{' '}
                            {decisions?.[stock.ticker] ? 'Open the desk’s latest call' : 'No call yet'}
                          </span>
                          <ArrowRight aria-hidden className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div
                        className="flex h-[200px] w-full flex-col items-center justify-center gap-1.5 rounded-lg border px-3 text-center"
                        style={{ backgroundColor: '#131722', borderColor: '#2a2e39' }}
                      >
                        <div className="font-mono text-sm font-bold text-white/90">
                          {stock.ticker.toUpperCase()}
                        </div>
                        <div className="text-[10px] font-medium uppercase tracking-wider text-white/40">
                          {stock.market}
                        </div>
                        <p className="mt-1 text-[11px] leading-snug text-white/50">
                          Not supported by the TradingView mini chart — only US
                          &amp; Crypto symbols render. Remove it and add a
                          supported one.
                        </p>
                        <div className="mt-1.5 flex items-center gap-3">
                          <a
                            href={`https://www.tradingview.com/symbols/NSE-${stock.ticker.toUpperCase()}/`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
                          >
                            <ExternalLink className="h-3 w-3" /> View on TradingView
                          </a>
                          <button
                            onClick={() => {
                              onRemove(stock.ticker);
                              toast.success(`${stock.ticker} removed from watchlist`);
                            }}
                            className="text-[11px] font-medium text-white/40 hover:text-white"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    )}
                    <button
                      aria-label={`Remove ${stock.ticker} from watchlist`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemove(stock.ticker);
                        toast.success(`${stock.ticker} removed from watchlist`);
                      }}
                      className="absolute left-1.5 top-1.5 z-10 flex h-6 w-6 items-center justify-center rounded-md bg-black/55 text-white/80 opacity-0 transition-opacity hover:bg-destructive/80 hover:text-white focus-visible:opacity-100 group-hover:opacity-100"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        {/* footer */}
        {items.length > 0 && (
          <div className="border-t border-border/60 p-2">
            <button
              onClick={() => setShowAll((s) => !s)}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
            >
              {showAll ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" /> Show Less
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" /> View All Watchlist ({items.length})
                </>
              )}
            </button>
          </div>
        )}
      </GlassCard>
    </motion.div>
  );
}
