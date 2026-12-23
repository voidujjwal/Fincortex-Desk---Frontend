'use client';

import { useState } from 'react';
import { useTheme } from 'next-themes';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star,
  Plus,
  ChevronDown,
  ChevronUp,
  ListPlus,
  X,
  ExternalLink,
  ArrowRight,
} from 'lucide-react';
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
import { cn } from '@/lib/utils';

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

const VERDICT_TONE: Record<Decision, string> = {
  BUY: 'text-success',
  HOLD: 'text-warning',
  SELL: 'text-destructive',
};

/** The desk's latest call on a ticker, or the next step when there is none. */
function VerdictLabel({ verdict }: { verdict?: WatchDecision }) {
  if (!verdict) return <span>No call yet · research it</span>;
  const word = verdict.decision.charAt(0) + verdict.decision.slice(1).toLowerCase();
  return (
    <span className={cn('font-medium', VERDICT_TONE[verdict.decision])}>
      {word}
      {verdict.confidence != null && <span className="tabular-nums"> {verdict.confidence}%</span>}
    </span>
  );
}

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
  onRemove: (stock: WatchStock) => void;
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
    <div className={className}>
      <GlassCard className="flex h-full flex-col overflow-hidden rounded-2xl">
        {/* header */}
        <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
          <div className="flex items-center gap-2">
            <Star className="h-4 w-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold">Watchlist</h2>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline" className="h-8 gap-1 px-2.5 text-xs" aria-label="Add stock to watchlist">
                <Plus className="h-3.5 w-3.5" /> <span className="lg:hidden xl:inline">Add stock</span>
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add to watchlist</DialogTitle>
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
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-muted/40">
              <ListPlus className="h-5 w-5 text-muted-foreground" aria-hidden />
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
                        <div className="flex items-stretch border-t border-border/60">
                          <button
                            type="button"
                            onClick={() => onSelect(stock)}
                            className="flex min-w-0 flex-1 items-center justify-between gap-2 px-3 py-2 text-left text-xs text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                          >
                            <span className="flex min-w-0 items-center gap-2">
                              <span className="font-mono font-semibold text-foreground">{stock.ticker}</span>
                              <VerdictLabel verdict={decisions?.[stock.ticker]} />
                            </span>
                            <ArrowRight aria-hidden className="h-3.5 w-3.5 shrink-0" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Remove ${stock.ticker} from watchlist`}
                            onClick={() => onRemove(stock)}
                            className="flex w-9 shrink-0 items-center justify-center border-l border-border/60 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col gap-2 rounded-lg border border-border/60 bg-muted/30 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex min-w-0 items-center gap-2 text-xs">
                            <span className="font-mono text-sm font-semibold text-foreground">{stock.ticker.toUpperCase()}</span>
                            <span className="text-muted-foreground">{stock.market}</span>
                          </span>
                          <button
                            type="button"
                            aria-label={`Remove ${stock.ticker} from watchlist`}
                            onClick={() => onRemove(stock)}
                            className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => onSelect(stock)}
                          className="flex items-center justify-between gap-2 rounded-md text-left text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <VerdictLabel verdict={decisions?.[stock.ticker]} />
                          <ArrowRight aria-hidden className="h-3.5 w-3.5 shrink-0" />
                        </button>
                        <a
                          href={`https://www.tradingview.com/symbols/NSE-${stock.ticker.toUpperCase()}/`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-xs text-primary hover:underline"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> Chart on TradingView
                        </a>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        {/* footer */}
        {items.length > VISIBLE_DEFAULT && (
          <div className="border-t border-border/60 p-2">
            <button
              onClick={() => setShowAll((s) => !s)}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
            >
              {showAll ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" /> Show fewer
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" /> Show all {items.length}
                </>
              )}
            </button>
          </div>
        )}
      </GlassCard>
    </div>
  );
}
