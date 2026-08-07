'use client';

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

type MarqueeProps = {
  children: ReactNode;
  className?: string;
  duration?: number;
  reverse?: boolean;
  /** gap between items */
  gap?: string;
};

/**
 * Infinite horizontal marquee. `children` are duplicated automatically,
 * so pass a single set of items.
 */
export function Marquee({
  children,
  className,
  duration = 32,
  reverse = false,
  gap = 'gap-0',
}: MarqueeProps) {
  return (
    <div className={cn('overflow-hidden', className)}>
      <motion.div
        aria-hidden={false}
        className={cn('flex w-max items-center', gap)}
        animate={{ x: reverse ? ['-50%', '0%'] : ['0%', '-50%'] }}
        transition={{ duration, repeat: Infinity, ease: 'linear' }}
      >
        <div className={cn('flex shrink-0 items-center', gap)}>{children}</div>
        <div className={cn('flex shrink-0 items-center', gap)} aria-hidden>
          {children}
        </div>
      </motion.div>
    </div>
  );
}