import '@/app/steps.css';
import '@/app/teach.css';
import Link from 'next/link';
import type { Metadata } from 'next';
import Shell from '@/components/Shell';
import PrintButton from '@/components/PrintButton';
import { BlockIcon } from '@/components/play/JuniorStrip';
import { requireRole } from '@/lib/auth';
import type { BlockName } from '@/lib/blocks';

export const metadata: Metadata = { title: 'Command cards' };
const PAGE: [BlockName, string, number][] = [['step', 'step forward', 6], ['turnLeft', 'turn left', 3], ['turnRight', 'turn right', 3], ['jump', 'jump', 2], ['repeat', 'repeat ___ times', 2]];

/** One A4 page of cards to cut out, for the activities without computers. */
export default async function CardsPage() {
  const user = await requireRole('admin', 'school', 'teacher');
  return (
    <Shell user={user}><div className="stack">
      <div className="spread no-print"><div><Link className="small" href="/teach">← Teacher kit</Link><h1>Command cards</h1><p className="muted">One page for each group of four. Cut along the lines. Class 3 can leave out jump and repeat.</p></div><PrintButton label="Print the cards" /></div>
      <div className="tk-cards">{PAGE.flatMap(([b, w, n]) => Array.from({ length: n }, (_, i) => <div key={b + i} className="tk-card"><i className={'gj-block b-' + b}><BlockIcon name={b} /></i><b>{w}</b></div>))}</div>
    </div></Shell>
  );
}
