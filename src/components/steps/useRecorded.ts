'use client';
import { useEffect, useState } from 'react';
import { hasRecording } from '@/components/play/fx';
import type { Speaker } from '@/lib/voice';
/** True when this line has a recorded voice. Lines without one get no read-aloud button, so nobody hears a robot voice. */
export function useRecorded(text: string, who: Speaker) {
  const [ok, setOk] = useState(false);
  useEffect(() => { let live = true; setOk(false); hasRecording(text, who).then(r => { if (live) setOk(r); }); return () => { live = false; }; }, [text, who]);
  return ok;
}
