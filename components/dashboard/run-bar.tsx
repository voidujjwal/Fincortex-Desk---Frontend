'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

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
  const out = remaining === 0;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const t = ticker.trim().toUpperCase();
    router.push(t ? `/new-analysis?ticker=${encodeURIComponent(t)}` : '/new-analysis');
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
          value={ticker}
          onChange={(e) => setTicker(e.target.value)}
          placeholder="Ticker, e.g. NVDA"
          autoComplete="off"
          spellCheck={false}
          maxLength={20}
          className="h-10 w-full font-mono uppercase placeholder:font-sans placeholder:normal-case sm:w-48"
        />
        <Button type="submit" className="h-10 shrink-0" disabled={out}>
          Run analysis
        </Button>
      </div>
      <p className="mt-1.5 text-xs text-muted-foreground" aria-live="polite">
        {note}
      </p>
    </form>
  );
}
