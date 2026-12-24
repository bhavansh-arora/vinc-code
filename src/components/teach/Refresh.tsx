'use client';
/** Keeps a page fresh during a lesson. It waits while the tab is hidden. */
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Refresh({ every = 20 }: { every?: number }) {
  const router = useRouter(), [on, setOn] = useState(true);
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => { if (!document.hidden) router.refresh(); }, every * 1000);
    return () => clearInterval(t);
  }, [on, every, router]);
  return <button type="button" className="btn small" aria-pressed={on} onClick={() => setOn(!on)}>{on ? 'Updating by itself · Pause' : 'Paused · Update by itself'}</button>;
}
