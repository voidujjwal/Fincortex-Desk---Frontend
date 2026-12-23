'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowRight } from 'lucide-react';
import { TICKER_MAX, marketForTicker, tickerProblem } from '@/lib/ticker';

/** Start a run from the dashboard: the ticker carries over to the research form. */
export function RunBar({
  remaining,
  dailyLimit,
}: {
  /** null = no daily limit (Pro); undefined = still loading */
  remaining: number | null | undefined;
  dailyLimit: number | null | undefined;
}) {
  const router = useRouter();
  const [ticker, setTicker] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // "/" jumps to the ticker box from anywhere on the dashboard.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const el = e.target as HTMLElement | null;
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName))) return;
      e.preventDefault();
      inputRef.current?.focus();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const out = remaining === 0;

  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const t = ticker.trim().toUpperCase();
    if (!t) {
      router.push('/new-analysis');
      return;
    }
    const problem = tickerProblem(t);
    if (problem) {
      setError(problem);
      inputRef.current?.focus();
      return;
    }
    const m = marketForTicker(t);
    router.push(`/new-analysis?ticker=${encodeURIComponent(t)}${m ? `&market=${m}` : ''}`);
  }

  const note =
    remaining === undefined
      ? ' '
      : remaining === null
        ? 'No daily limit on your plan'
        : out
          ? 'No runs left today. The limit resets at 00:00 UTC.'
          : `${remaining} of ${dailyLimit} runs left today`;

  return (
    <form onSubmit={submit} className="w-full sm:w-auto">
      <div className="flex gap-2">
        <label htmlFor="run-ticker" className="sr-only">
          Ticker to research
        </label>
        <Input
          id="run-ticker"
          ref={inputRef}
          value={ticker}
          onChange={(e) => {
            setTicker(e.target.value);
            if (error) setError(null);
          }}
          aria-invalid={!!error}
          aria-describedby="run-note"
          placeholder="Ticker, e.g. NVDA"
          aria-keyshortcuts="/"
          title="Press / to jump here"
          autoComplete="off"
          spellCheck={false}
          maxLength={TICKER_MAX}
          className="h-10 w-full font-mono uppercase placeholder:font-sans placeholder:normal-case sm:w-48"
        />
        <Button type="submit" className="group/run h-10 shrink-0 gap-1.5" disabled={out}>
          Set up research <ArrowRight aria-hidden className="h-4 w-4 transition-transform duration-200 group-hover/run:translate-x-0.5" />
        </Button>
      </div>
      <p id="run-note" className={error ? 'mt-1.5 text-xs text-destructive' : 'mt-1.5 text-xs text-muted-foreground'} aria-live="polite">
        {error ?? note}
      </p>
    </form>
  );
}
