'use client';
import { useEffect, useState } from 'react';
import { speak, stopSpeaking } from '@/components/play/fx';
import { useRecorded } from '@/components/steps/useRecorded';
import type { CharId } from '@/lib/crew';

/** Plays one recorded line of a character. Shown only when the recording exists, so nobody hears a robot voice. */
export default function HearFriend({ who, name, text }: { who: CharId; name: string; text: string }) {
  const ready = useRecorded(text, who), [on, setOn] = useState(false);
  useEffect(() => {
    // Any other voice that starts or stops ends this one.
    const h = (e: Event) => { if (!(e as CustomEvent<boolean>).detail) setOn(false); };
    window.addEventListener('vinc-speak', h);
    return () => window.removeEventListener('vinc-speak', h);
  }, []);
  if (!ready) return <span className="lp-hear-gap" aria-hidden="true" />;
  return (
    <button type="button" className={'lp-hear' + (on ? ' on' : '')} aria-pressed={on} aria-label={on ? `Stop ${name}` : `Hear ${name}`}
      onClick={() => { if (on) { stopSpeaking(); setOn(false); return; } speak(text, true, who); setOn(true); }}>
      <span aria-hidden="true">{on ? '⏹' : '🔊'}</span> {on ? 'Speaking…' : `Hear ${name}`}
    </button>
  );
}
