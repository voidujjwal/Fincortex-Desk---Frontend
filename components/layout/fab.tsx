'use client';

import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';

export function Fab() {
  const router = useRouter();
  const pathname = usePathname();
  // The dashboard has its own Run analysis field and the form has its submit
  // button at the bottom; the floating button would sit on top of them.
  if (pathname === '/dashboard' || pathname.startsWith('/new-analysis')) return null;
  return (
    <motion.button
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={() => router.push('/new-analysis')}
      className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_6px_16px_-4px_rgba(0,0,0,0.35)] md:hidden"
      aria-label="New analysis"
    >
      <Sparkles className="h-6 w-6" />
    </motion.button>
  );
}
