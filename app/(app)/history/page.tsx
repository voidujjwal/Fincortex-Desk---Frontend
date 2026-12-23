'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Trash2,
  Clock,
  Cpu,
  History as HistoryIcon,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner';

import { GlassCard } from '@/components/shared/glass-card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { DECISION_STYLES } from '@/lib/constants';
import { getSupabase } from '@/lib/supabase-singleton';
import { useDeleteAnalysis } from '@/hooks/use-data';
import { DEMO_ANALYSES } from '@/lib/demo-data';
import type { AnalysisRow, Decision } from '@/lib/types';
import { cn } from '@/lib/utils';

type SortKey = 'created_at' | 'ticker' | 'decision' | 'confidence' | 'status' | 'duration_ms';
type SortDir = 'asc' | 'desc';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: '2-digit',
  });
}
function formatDuration(ms: number | null) {
  if (!ms) return '—';
  if (ms < 1000) return `${ms}ms`;
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}m ${s % 60}s`;
}

const STATUS_LABELS: Record<string, { label: string; cls: string }> = {
  pending: { label: 'Pending', cls: 'bg-muted/40 text-muted-foreground' },
  running: { label: 'Running', cls: 'bg-primary/10 text-primary' },
  completed: { label: 'Completed', cls: 'bg-success/10 text-success' },
  failed: { label: 'Failed', cls: 'bg-destructive/10 text-destructive' },
  canceled: { label: 'Canceled', cls: 'bg-muted/40 text-muted-foreground' },
  stalled: { label: 'Stalled', cls: 'bg-warning/10 text-warning' },
};

/**
 * Status to show for a run. Matches the dashboard card: a run still pending or
 * running 30+ minutes after it started never reported back (the server stops runs
 * at 15 minutes), so it is shown as stalled.
 */
function displayStatus(a: Pick<AnalysisRow, 'status' | 'created_at'>): string {
  if (a.status === 'pending' || a.status === 'running') {
    const ageMin = (Date.now() - new Date(a.created_at).getTime()) / 60000;
    if (ageMin > 30) return 'stalled';
  }
  return a.status;
}

export default function HistoryPage() {
  const params = useSearchParams();
  const [rows, setRows] = useState<AnalysisRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(params.get('search') || '');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortKey, setSortKey] = useState<SortKey>('created_at');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const deleteMut = useDeleteAnalysis();

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        if (typeof window !== 'undefined' && localStorage.getItem('fincortex-desk-demo-user')) {
          setRows(DEMO_ANALYSES);
          return;
        }
        const supabase = getSupabase();
        const { data } = await supabase
          .from('analyses')
          .select(
            'id, ticker, market, analysis_date, status, decision, confidence, risk_level, selected_models, execution_time, created_at'
          )
          .order('created_at', { ascending: false })
          .limit(200);
        setRows(
          ((data || []) as Record<string, unknown>[]).map((r) => ({
            ...r,
            models_used: Array.isArray(r.selected_models)
              ? r.selected_models
              : r.selected_models && typeof r.selected_models === 'object'
                ? Array.from(new Set(Object.values(r.selected_models as Record<string, string>)))
                : [],
            duration_ms: typeof r.execution_time === 'number' ? r.execution_time * 1000 : null,
          })) as unknown as AnalysisRow[]
        );
      } catch {
        toast.error('Failed to load history');
      } finally {
        setLoading(false);
      }
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    let r = rows;
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      r = r.filter(
        (a) =>
          a.ticker.toLowerCase().includes(q) ||
          a.market.toLowerCase().includes(q) ||
          (a.models_used || []).some((m) => m.toLowerCase().includes(q))
      );
    }
    if (statusFilter !== 'all') {
      r = r.filter((a) => displayStatus(a) === statusFilter);
    }
    r = [...r].sort((a, b) => {
      let av: string | number = a[sortKey] as string | number;
      let bv: string | number = b[sortKey] as string | number;
      if (av == null) av = '';
      if (bv == null) bv = '';
      if (typeof av === 'string' && typeof bv === 'string') {
        return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
      }
      return sortDir === 'asc'
        ? (av as number) - (bv as number)
        : (bv as number) - (av as number);
    });
    return r;
  }, [rows, search, statusFilter, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageRows = filtered.slice((page - 1) * pageSize, page * pageSize);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  }

  function SortIcon({ k }: { k: SortKey }) {
    if (sortKey !== k) return <ArrowUpDown className="ml-1 inline h-3 w-3 opacity-40" />;
    return sortDir === 'asc' ? (
      <ArrowUp className="ml-1 inline h-3 w-3" />
    ) : (
      <ArrowDown className="ml-1 inline h-3 w-3" />
    );
  }

  async function handleDelete(id: string) {
    try {
      await deleteMut.mutateAsync(id);
      setRows((r) => r.filter((x) => x.id !== id));
      toast.success('Analysis deleted');
    } catch {
      toast.error('Failed to delete');
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 md:py-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <div className="flex items-center gap-2">
          <HistoryIcon className="h-5 w-5 text-primary" />
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Research History</h1>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          All your past analyses, searchable and sortable.
        </p>
      </motion.div>

      {/* controls */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search ticker, market, or model…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-9"
          />
        </div>
        <Select
          value={statusFilter}
          onValueChange={(v) => {
            setStatusFilter(v);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-[160px] bg-muted/30">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="running">Running</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="stalled">Stalled</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
            <SelectItem value="canceled">Canceled</SelectItem>
          </SelectContent>
        </Select>
      </motion.div>

      <GlassCard className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-border/60 hover:bg-transparent">
              <TableHead>
                <button className="font-medium" onClick={() => toggleSort('ticker')}>
                  Ticker <SortIcon k="ticker" />
                </button>
              </TableHead>
              <TableHead>
                <button className="font-medium" onClick={() => toggleSort('created_at')}>
                  Date <SortIcon k="created_at" />
                </button>
              </TableHead>
              <TableHead>
                <button className="font-medium" onClick={() => toggleSort('decision')}>
                  Decision <SortIcon k="decision" />
                </button>
              </TableHead>
              <TableHead>
                <button className="font-medium" onClick={() => toggleSort('confidence')}>
                  Confidence <SortIcon k="confidence" />
                </button>
              </TableHead>
              <TableHead>
                <button className="font-medium" onClick={() => toggleSort('status')}>
                  Status <SortIcon k="status" />
                </button>
              </TableHead>
              <TableHead className="hidden md:table-cell">Models</TableHead>
              <TableHead>
                <button className="font-medium" onClick={() => toggleSort('duration_ms')}>
                  Duration <SortIcon k="duration_ms" />
                </button>
              </TableHead>
              <TableHead className="w-12" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 8 }).map((__, j) => (
                    <TableCell key={j}>
                      <Skeleton className="h-5 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : pageRows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="py-12 text-center">
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <HistoryIcon className="h-8 w-8 opacity-40" />
                    <span>No analyses found</span>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              pageRows.map((row) => {
                const style = row.decision
                  ? DECISION_STYLES[row.decision as Decision]
                  : null;
                const st = STATUS_LABELS[displayStatus(row)] || STATUS_LABELS.pending;
                return (
                  <TableRow key={row.id} className="group cursor-pointer border-border/60">
                    <TableCell>
                      <Link href={`/analysis/${row.id}`} className="block">
                        <span className="font-mono font-semibold">{row.ticker}</span>
                        <span className="ml-2 text-xs text-muted-foreground">{row.market}</span>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/analysis/${row.id}`} className="block text-sm text-muted-foreground">
                        {formatDate(row.created_at)}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/analysis/${row.id}`} className="block">
                        {row.decision && style ? (
                          <span
                            className={cn(
                              'rounded-md border px-2 py-0.5 text-xs font-bold',
                              style.bg,
                              style.text,
                              style.border
                            )}
                          >
                            {row.decision}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/analysis/${row.id}`} className="block text-sm">
                        {row.confidence != null ? `${row.confidence}%` : '—'}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/analysis/${row.id}`} className="block">
                        <span
                          className={cn(
                            'rounded-full px-2.5 py-0.5 text-xs font-medium',
                            st.cls
                          )}
                        >
                          {st.label}
                        </span>
                      </Link>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <Link href={`/analysis/${row.id}`} className="block">
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Cpu className="h-3 w-3" />
                          {(row.models_used || []).slice(0, 2).join(', ')}
                          {(row.models_used || []).length > 2 && '…'}
                        </span>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/analysis/${row.id}`} className="block text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatDuration(row.duration_ms)}
                        </span>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <button
                            className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-all hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete this analysis?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will permanently remove the {row.ticker} analysis from
                              your history. This cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleDelete(row.id)}
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </GlassCard>

      {/* pagination */}
      {filtered.length > pageSize && (
        <div className="mt-4 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, filtered.length)} of{' '}
            {filtered.length}
          </span>
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className={cn(page === 1 && 'pointer-events-none opacity-50')}
                />
              </PaginationItem>
              {Array.from({ length: totalPages }).slice(0, 5).map((_, i) => (
                <PaginationItem key={i}>
                  <button
                    onClick={() => setPage(i + 1)}
                    className={cn(
                      'flex h-9 w-9 items-center justify-center rounded-md text-sm',
                      page === i + 1
                        ? 'border border-border bg-background font-medium'
                        : 'text-muted-foreground hover:bg-muted/60'
                    )}
                  >
                    {i + 1}
                  </button>
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationNext
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className={cn(page === totalPages && 'pointer-events-none opacity-50')}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </div>
  );
}
