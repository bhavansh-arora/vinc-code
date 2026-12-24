'use client';
/** A real "predict first" question on the landing page. It runs here, without the server. */
import dynamic from 'next/dynamic';
import { useState } from 'react';
import '@/app/steps.css';
import type { PublicQuestion } from '@/lib/steps-kit';
const QuestionCard = dynamic(() => import('@/components/steps/QuestionCard'), { ssr: false, loading: () => <p className="dl-small">Loading…</p> });
const Q: PublicQuestion[] = [
  { id: 'demo-1', kind: 'tap', lang: 'blocks', ask: 'Tap the square where Vinc will stop.', map: ['.....', '.....', '.....', '^....'], code: 'step()\nstep()\nturnRight()\nstep()\nstep()\nstep()' },
  { id: 'demo-2', kind: 'tap', lang: 'script', ask: 'Now with a loop. Where will Vinc stop?', map: ['.....', '.....', '.....', '>....'], code: 'for i in range(3):\n    step()\n    turn_left()\n    step()\n    turn_right()' }
];
const A: { at: [number, number]; why: string }[] = [
  { at: [1, 3], why: 'Two steps up, then a right turn. A turn does not move Vinc, so the last three steps all go to the right.' },
  { at: [0, 3], why: 'Each round takes Vinc one square to the right and one square up. Three rounds make three squares each way.' }
];
export default function PredictDemo() {
  const [n, setN] = useState(0), [round, setRound] = useState(0);
  return (
    <div className="dl-card still lp-predict">
      <span className="gm-kicker">🔮 Predict first · try it</span>
      <QuestionCard key={round} q={Q[n]} tutor="hoot" button={n === 0 ? 'Next ▶' : 'Again ↺'} onDone={() => { setN(1 - n); setRound(r => r + 1); }}
        ask={async a => ({ right: Array.isArray(a) && a[0] === A[n].at[0] && a[1] === A[n].at[1], answer: A[n].at, why: A[n].why })} />
    </div>
  );
}
