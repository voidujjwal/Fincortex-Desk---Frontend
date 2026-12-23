'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

type Session = { name: string; tz: string; open: [number, number]; close: [number, number]; always?: boolean };

// Regular sessions only: exchange holidays are not modelled.
const SESSIONS: Session[] = [
  { name: 'NYSE', tz: 'America/New_York', open: [9, 30], close: [16, 0] },
  { name: 'NSE', tz: 'Asia/Kolkata', open: [9, 15], close: [15, 30] },
  { name: 'Crypto', tz: 'UTC', open: [0, 0], close: [24, 0], always: true },
];

function localParts(now: Date, tz: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return { weekday: get('weekday'), minutes: Number(get('hour')) * 60 + Number(get('minute')) };
}

function status(s: Session, now: Date): { open: boolean; note: string } {
  if (s.always) return { open: true, note: 'Trades around the clock' };
  const { weekday, minutes } = localParts(now, s.tz);
  const open = s.open[0] * 60 + s.open[1];
  const close = s.close[0] * 60 + s.close[1];
  const weekend = weekday === 'Sat' || weekday === 'Sun';
  if (!weekend && minutes >= open && minutes < close) {
    const left = close - minutes;
    return { open: true, note: `Closes in ${Math.floor(left / 60)}h ${left % 60}m` };
  }
  if (!weekend && minutes < open) {
    const until = open - minutes;
    return { open: false, note: `Opens in ${Math.floor(until / 60)}h ${until % 60}m` };
  }
  return { open: false, note: weekend || weekday === 'Fri' ? 'Opens Monday' : 'Opens tomorrow' };
}

/** Which markets are trading right now, so a call can be read against the session. */
export function MarketHours({ className }: { className?: string }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <ul aria-label="Market hours" className={cn('flex flex-wrap gap-2', className)}>
      {SESSIONS.map((s) => {
        const st = now ? status(s, now) : null;
        return (
          <li
            key={s.name}
            className="flex items-center gap-2 rounded-full border border-border/60 bg-muted/20 px-3 py-1 text-xs"
          >
            <span aria-hidden className="relative flex h-2 w-2">
              {st?.open && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60 motion-reduce:hidden" />
              )}
              <span className={cn('relative inline-flex h-2 w-2 rounded-full', st?.open ? 'bg-success' : 'bg-muted-foreground/60')} />
            </span>
            <span className="font-medium text-foreground">{s.name}</span>
            <span className="text-muted-foreground">
              {st ? (st.open ? 'Open' : 'Closed') : '…'}
              {st && <span className="hidden sm:inline"> · {st.note}</span>}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
