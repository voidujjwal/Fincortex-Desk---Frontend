import { cn } from '@/lib/utils';

/** The FinCortex Desk mark. The same drawing is the browser tab icon (app/icon.svg). */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={cn('h-7 w-7 shrink-0', className)} aria-hidden>
      <rect width="28" height="28" rx="7" className="fill-foreground" />
      <path
        d="M6.5 18.5 11 13l3.5 3.5L21.5 9"
        fill="none"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-background"
      />
    </svg>
  );
}
