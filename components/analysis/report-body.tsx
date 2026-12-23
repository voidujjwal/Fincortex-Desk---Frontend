'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ChevronDown } from 'lucide-react';
import { Markdown } from '@/components/shared/markdown';
import { TypingCursor } from '@/components/shared/status-badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { EASE_OUT } from '@/components/shared/motion';
import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';

/** Drop a leading heading that only repeats the card's own title ("Technical Analysis — AAPL"). */
export function stripLeadingTitle(md: string) {
  return md.replace(/^\s*#{1,3}\s+[^\n]*(analysis|report|sentiment|case)[^\n]*\n+/i, '');
}

function Text({ content }: { content: string }) {
  const renderMd = useAppStore((s) => s.settings.markdown_rendering);
  return renderMd ? (
    <Markdown content={content} />
  ) : (
    <pre className="whitespace-pre-wrap font-mono text-xs text-foreground">{content}</pre>
  );
}

/**
 * An agent's report. While it streams, a bounded tail that follows new text
 * unless the reader scrolls up. Once finished, it starts at the top, clipped
 * to a preview that opens in place.
 */
export function ReportBody({
  content,
  running,
  empty,
  clampPx = 320,
}: {
  content: string;
  running: boolean;
  /** What to say when there is no text yet. */
  empty: React.ReactNode;
  clampPx?: number;
}) {
  const tailRef = useRef<HTMLDivElement>(null);
  const [follow, setFollow] = useState(true);
  const [open, setOpen] = useState(false);
  const measureRef = useRef<HTMLDivElement>(null);
  const [overflows, setOverflows] = useState(false);

  // Follow the stream only while running and only while the reader is at the bottom.
  useEffect(() => {
    const el = tailRef.current;
    if (running && follow && el) el.scrollTop = el.scrollHeight;
  }, [content, running, follow]);

  useLayoutEffect(() => {
    const el = measureRef.current;
    if (el) setOverflows(el.scrollHeight > clampPx + 40);
  }, [content, running, clampPx]);

  if (!content) {
    return <div className="px-4 py-4 text-sm text-muted-foreground">{empty}</div>;
  }

  if (running) {
    return (
      <div className="relative">
        <div
          ref={tailRef}
          onScroll={(e) => {
            const el = e.currentTarget;
            setFollow(el.scrollHeight - el.scrollTop - el.clientHeight < 24);
          }}
          className="scrollbar-thin max-h-72 overflow-y-auto px-4 py-3 [mask-image:linear-gradient(to_bottom,transparent,black_24px)]"
          aria-live="off"
        >
          <Text content={content} />
          <TypingCursor />
        </div>
        <AnimatePresence>
          {!follow && (
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.15, ease: EASE_OUT }}
              onClick={() => setFollow(true)}
              className="absolute bottom-3 right-4 flex items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ArrowDown className="h-3.5 w-3.5" aria-hidden /> Jump to live
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="px-4 py-3">
      <motion.div
        ref={measureRef}
        initial={false}
        animate={{ height: open || !overflows ? 'auto' : clampPx }}
        transition={{ duration: 0.3, ease: EASE_OUT }}
        className={cn(
          'relative overflow-hidden',
          !open && overflows && '[mask-image:linear-gradient(to_bottom,black_70%,transparent)]'
        )}
      >
        <Text content={content} />
      </motion.div>
      {overflows && (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="mt-2 flex items-center gap-1 rounded text-sm font-medium text-primary hover:text-primary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ChevronDown aria-hidden className={cn('h-4 w-4 transition-transform duration-200', open && 'rotate-180')} />
          {open ? 'Show less' : 'Read the full report'}
        </button>
      )}
    </div>
  );
}

/** The whole report in a focused reading view: backdrop, Esc to close, focus kept inside. */
export function ReaderDialog({
  open,
  onOpenChange,
  title,
  subtitle,
  content,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  subtitle?: string;
  content: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {subtitle && <DialogDescription>{subtitle}</DialogDescription>}
        </DialogHeader>
        <div className="max-w-[72ch] text-[15px] leading-relaxed">
          <Text content={content} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
