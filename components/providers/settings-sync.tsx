'use client';

import { useEffect, useState } from 'react';
import { useAppStore } from '@/lib/store';

export function SettingsSync() {
  const setSettings = useAppStore((s) => s.setSettings);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (done) return;
    const raw = localStorage.getItem('fincortex-desk-app');
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed?.state?.settings) {
          setSettings(parsed.state.settings);
        }
      } catch {
        // ignore
      }
    }
    setDone(true);
  }, [done, setSettings]);

  return null;
}
