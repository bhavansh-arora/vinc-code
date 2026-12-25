'use client';
import { useEffect, useState } from 'react';
import { speak, stopSpeaking } from '@/components/play/fx';
import { useRecorded } from '@/components/steps/useRecorded';
import type { Line } from '@/lib/ailab/voice';

/** Reads one line aloud. The button is there only when the line has a recorded voice. */
export default function Listen({ line }: { line: Line }) {
  const ready = useRecorded(line.text, line.who), [on, setOn] = useState(false);
  useEffect(() => { const h = (e: Event) => { if (!(e as CustomEvent<boolean>).detail) setOn(false); }; window.addEventListener('vinc-speak', h); return () => window.removeEventListener('vinc-speak', h); }, []);
  useEffect(() => () => stopSpeaking(), [line.text]);
  return ready ? <button type="button" className="al-listen" aria-pressed={on} onClick={() => { if (on) { stopSpeaking(); setOn(false); } else { speak(line.text, true, line.who); setOn(true); } }}><span aria-hidden="true">{on ? '⏹' : '🔊'}</span> {on ? 'Stop' : 'Listen'}</button> : null;
}
