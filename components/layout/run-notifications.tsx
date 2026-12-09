'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useRecentAnalyses } from '@/hooks/use-data';
import type { AnalysisRow } from '@/lib/types';

const SEEN_KEY = 'fincortex-notifications-seen';
const WINDOW_MS = 3 * 24 * 60 * 60 * 1000;

function when(a: AnalysisRow): number {
  return new Date(a.created_at).getTime();
}

function describe(a: AnalysisRow): string {
  if (a.status === 'completed') return a.decision ? `Finished: ${a.decision.toLowerCase()} call` : 'Finished';
  if (a.status === 'failed') return 'Failed before reaching a call';
  if (a.status === 'canceled') return 'Canceled';
  return a.status === 'running' ? 'Running now' : 'Queued';
}

function ago(ms: number): string {
  const m = Math.max(1, Math.round((Date.now() - ms) / 60000));
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  return h < 24 ? `${h}h ago` : `${Math.round(h / 24)}d ago`;
}

/** Updates on the user's own runs from the last three days. Unread = newer than the last time the menu was opened. */
export function RunNotifications() {
  const { data } = useRecentAnalyses(6);
  const [seenAt, setSeenAt] = useState<number | null>(null);

  useEffect(() => {
    setSeenAt(Number(window.localStorage.getItem(SEEN_KEY) || 0));
  }, []);

  const items = useMemo(
    () => ((data ?? []) as AnalysisRow[]).filter((a) => Date.now() - when(a) < WINDOW_MS),
    [data]
  );
  const unread = seenAt == null ? 0 : items.filter((a) => when(a) > seenAt).length;

  function markSeen(open: boolean) {
    if (!open) return;
    const now = Date.now();
    window.localStorage.setItem(SEEN_KEY, String(now));
    setSeenAt(now);
  }

  return (
    <DropdownMenu onOpenChange={markSeen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative h-9 w-9"
          aria-label={unread ? `Notifications, ${unread} new` : 'Notifications'}
        >
          <Bell className="h-4 w-4" />
          {unread > 0 && <span aria-hidden className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-primary" />}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel>Your recent runs</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {items.length === 0 ? (
          <p className="px-2 py-3 text-sm text-muted-foreground">No runs in the last three days.</p>
        ) : (
          items.map((a) => (
            <DropdownMenuItem key={a.id} asChild className="flex flex-col items-start gap-0.5 py-2">
              <Link href={`/analysis/${a.id}`}>
                <span className="text-sm font-medium">{a.ticker}</span>
                <span className="text-xs text-muted-foreground">
                  {describe(a)} · {ago(when(a))}
                </span>
              </Link>
            </DropdownMenuItem>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
