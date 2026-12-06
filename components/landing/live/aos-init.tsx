'use client';

import { useEffect } from 'react';
import AOS from 'aos';
import 'aos/dist/aos.css';

/** Starts AOS once for simple, one-shot scroll reveals on the landing page. */
export function AosInit({ refreshKey }: { refreshKey?: unknown }) {
  useEffect(() => {
    AOS.init({
      duration: 700,
      easing: 'ease-out-cubic',
      once: true,
      offset: 60,
      disable: () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    });
  }, []);

  useEffect(() => {
    // new data-aos nodes arrive after the live data loads
    const id = window.setTimeout(() => AOS.refreshHard(), 50);
    return () => window.clearTimeout(id);
  }, [refreshKey]);

  return null;
}
