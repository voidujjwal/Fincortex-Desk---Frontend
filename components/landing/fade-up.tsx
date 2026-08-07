'use client';

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export const EASE = [0.22, 1, 0.36, 1] as const;

type FadeUpProps = {
  children: ReactNode;
  className?: string;
  /** initial px offset */
  y?: number;
  delay?: number;
  duration?: number;
  /** scroll triggered (default true). Use false for on-load hero reveals. */
  scroll?: boolean;
};

export function FadeUp({
  children,
  className,
  y = 80,
  delay = 0,
  duration = 0.9,
  scroll = true,
}: FadeUpProps) {
  const base = {
    initial: { opacity: 0, y },
    animate: { opacity: 1, y: 0 },
    transition: { duration, delay, ease: EASE },
  };
  return (
    <motion.div
      className={cn(className)}
      {...base}
      {...(scroll
        ? { whileInView: base.animate, viewport: { once: true, margin: '-80px' } }
        : {})}
    >
      {children}
    </motion.div>
  );
}