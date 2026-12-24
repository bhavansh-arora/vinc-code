'use client';
import { useEffect } from 'react';
import type { Strand } from '@/lib/cbse-rules';

/** Counts active learning time: only while this tab is in front and was used in the last 90 seconds. */
export default function TimeBeat({ strand }: { strand: Strand }) {
  useEffect(() => {
    let last = Date.now();
    const touch = () => { last = Date.now(); };
    const events = ['pointerdown', 'pointermove', 'keydown', 'scroll'] as const;
    events.forEach(e => window.addEventListener(e, touch, { passive: true }));
    const id = setInterval(() => {
      if (document.visibilityState !== 'visible' || Date.now() - last > 90_000) return;
      fetch('/api/learn/time', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ strand }) }).catch(() => {});
    }, 30_000);
    return () => { clearInterval(id); events.forEach(e => window.removeEventListener(e, touch)); };
  }, [strand]);
  return null;
}
