import { cn } from '@/lib/utils';

export function GlassCard({
  className,
  children,
  hover,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { hover?: boolean }) {
  return (
    <div
      className={cn(
        'glass rounded-xl shadow-sm',
        hover &&
          'transition-all duration-300 hover:shadow-md hover:border-primary/30',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function NeonGlow({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'pointer-events-none absolute inset-0 -z-10 opacity-60 blur-3xl',
        className
      )}
    />
  );
}

export function AnimatedGrid() {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 grid-bg opacity-[0.15] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
  );
}
