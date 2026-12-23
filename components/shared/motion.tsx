'use client';

import { useEffect, useRef } from 'react';
import { animate, motion, useInView, useReducedMotion, type Variants } from 'framer-motion';

/** Exponential ease-out: quick to arrive, gentle to settle. */
export const EASE_OUT = [0.16, 1, 0.3, 1] as const;

/** Children marked with `revealItem` arrive in a short cascade, once. */
export const revealGroup: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.04, delayChildren: 0.02 } },
};

export const revealItem: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.24, ease: EASE_OUT } },
};

export function Reveal({
  children,
  className,
  as = 'div',
}: {
  children: React.ReactNode;
  className?: string;
  as?: 'div' | 'section' | 'ul' | 'ol';
}) {
  const Comp = motion[as];
  return (
    <Comp className={className} variants={revealGroup} initial="hidden" animate="show">
      {children}
    </Comp>
  );
}

/** Counts up to `value` the first time it scrolls into view. */
export function CountUp({
  value,
  decimals = 0,
  suffix = '',
  prefix = '',
  className,
}: {
  value: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const format = (n: number) => `${prefix}${n.toFixed(decimals)}${suffix}`;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduce) {
      el.textContent = format(value);
      return;
    }
    if (!inView) {
      el.textContent = format(0);
      return;
    }
    const controls = animate(0, value, {
      duration: 0.7,
      ease: EASE_OUT,
      onUpdate: (n) => {
        el.textContent = format(n);
      },
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, inView, reduce]);

  return (
    <span ref={ref} className={className} aria-label={format(value)}>
      {format(value)}
    </span>
  );
}

/** A bar that grows from its origin to `pct` of the track, once in view. */
export function GrowBar({
  pct,
  className,
  origin = 'left',
  delay = 0,
}: {
  pct: number;
  className?: string;
  origin?: 'left' | 'right';
  delay?: number;
}) {
  // Watch the full-size wrapper: a bar scaled to zero has no area to observe.
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const width = `${Math.max(0, Math.min(100, pct))}%`;
  return (
    <span ref={ref} aria-hidden className="flex h-full" style={{ width, justifyContent: origin === 'right' ? 'flex-end' : 'flex-start' }}>
      <motion.span
        className={className}
        style={{ width: '100%', transformOrigin: origin }}
        initial={reduce ? false : { scaleX: 0 }}
        animate={inView || reduce ? { scaleX: 1 } : { scaleX: 0 }}
        transition={{ duration: 0.6, ease: EASE_OUT, delay }}
      />
    </span>
  );
}
