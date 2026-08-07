'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { EASE } from './fade-up';

/**
 * Rolling text — the label slides up and reveals a duplicate copy from below,
 * mimicking the Framer hover text-swap on the Trenox template.
 */
function Roll({ text, active }: { text: string; active: boolean }) {
  return (
    <span className="relative inline-flex items-center overflow-hidden">
      <motion.span
        className="block whitespace-nowrap"
        animate={{ y: active ? '-110%' : '0%' }}
        transition={{ duration: 0.4, ease: EASE }}
      >
        {text}
      </motion.span>
      <motion.span
        aria-hidden
        className="absolute left-0 block whitespace-nowrap"
        animate={{ y: active ? '0%' : '110%' }}
        transition={{ duration: 0.4, ease: EASE }}
      >
        {text}
      </motion.span>
    </span>
  );
}

type PillButtonProps = {
  href: string;
  children: string;
  variant?: 'primary' | 'secondary';
  className?: string;
  external?: boolean;
};

export function PillButton({
  href,
  children,
  variant = 'primary',
  className,
  external,
}: PillButtonProps) {
  const [hover, setHover] = useState(false);
  const primary = variant === 'primary';

  const inner = (
    <>
      <Roll text={children} active={hover} />
      <span className="grid h-6 w-6 place-items-center rounded-full">
        <motion.span
          animate={{ rotate: hover ? 0 : -45 }}
          transition={{ duration: 0.4, ease: EASE }}
          className="grid h-6 w-6 place-items-center"
        >
          <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />
        </motion.span>
      </span>
    </>
  );

  const cls = cn(
    'group inline-flex items-center gap-3 rounded-full px-7 py-3 text-sm font-medium transition-colors duration-300 sm:px-8 sm:py-3.5',
    primary
      ? 'bg-white text-black hover:bg-[#ff640d] hover:text-white'
      : 'border border-white/15 text-white hover:border-white/40',
    className
  );

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className={cls}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
      >
        {inner}
      </a>
    );
  }

  return (
    <Link
      href={href}
      className={cls}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {inner}
    </Link>
  );
}

/**
 * Small link-style button used in feature rows: text + right arrow.
 */
export function LinkButton({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        'group inline-flex items-center gap-2 text-sm font-medium text-[#ff8c45] transition-colors hover:text-white',
        className
      )}
    >
      <span className="relative flex flex-col overflow-hidden py-1">
        <motion.span className="block">Get Started</motion.span>
        <motion.span aria-hidden className="absolute block translate-y-[110%]">
          Get Started
        </motion.span>
      </span>
      <motion.span
        initial={false}
        whileInView="rest"
        className="shrink-0"
      >
        <ArrowUpRight
          className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          strokeWidth={1.8}
        />
      </motion.span>
    </Link>
  );
}

/**
 * Hero / section pill badge: white pill with rolling "Introducing our Insights"
 * label and an arrow chip that inverts to the orange accent on hover.
 */
export function Badge({
  text = 'Introducing our Insights',
  className,
}: {
  text?: string;
  className?: string;
}) {
  const [hover, setHover] = useState(false);
  return (
    <span
      className={cn(
        'group inline-flex items-center gap-2.5 rounded-full bg-white py-1.5 pl-4 pr-1.5 text-black select-none',
        className
      )}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <Roll text={text} active={hover} />
      <span className="grid h-7 w-7 place-items-center rounded-full bg-black/5 transition-colors duration-300 group-hover:bg-[#ff640d]">
        <motion.span
          animate={{ rotate: hover ? 0 : -45 }}
          transition={{ duration: 0.45, ease: EASE }}
          className="grid h-5 w-5 place-items-center"
        >
          <ArrowUpRight
            className="h-3.5 w-3.5 transition-colors duration-300 group-hover:text-white"
            strokeWidth={2}
          />
        </motion.span>
      </span>
    </span>
  );
}

/**
 * Navbar link with the slide-up roll hover, styled like Trenox nav items.
 */
export function NavRoll({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  const [hover, setHover] = useState(false);
  return (
    <span
      className={cn(
        'relative inline-flex h-[1.1em] flex-col overflow-hidden text-sm text-white/70 transition-colors duration-300 hover:text-white',
        className
      )}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <motion.span
        className="block"
        animate={{ y: hover ? '-110%' : '0%' }}
        transition={{ duration: 0.4, ease: EASE }}
      >
        {children}
      </motion.span>
      <motion.span
        aria-hidden
        className="absolute left-0 block text-[#ff640d]"
        animate={{ y: hover ? '0%' : '110%' }}
        transition={{ duration: 0.4, ease: EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export { AnimatePresence };