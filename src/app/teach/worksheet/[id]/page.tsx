import '@/app/steps.css';
import '@/app/teach.css';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Shell from '@/components/Shell';
import PrintButton from '@/components/PrintButton';
import SheetQuestion from '@/components/teach/Sheet';
import { requireRole } from '@/lib/auth';
import { brandOf } from '@/lib/brand-db';
import { lessonById } from '@/data/lessons';
import { sheetCode, worksheetFor } from '@/lib/teach';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> { const l = lessonById((await params).id); return { title: l ? `Worksheet: ${l.title}` : 'Worksheet' }; }

export default async function SheetPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ v?: string; answers?: string }> }) {
  const user = await requireRole('admin', 'school', 'teacher'), l = lessonById((await params).id); if (!l) notFound();
  const sp = await searchParams, v = Math.min(9, Math.max(1, Math.floor(Number(sp.v)) || 1)), items = worksheetFor(l.id, v), key = sp.answers === '1', code = sheetCode(l.id, v);
  const url = (o: { v?: number; answers?: boolean }) => `/teach/worksheet/${l.id}?v=${o.v ?? v}${o.answers ?? key ? '&answers=1' : ''}`;
  return (
    <Shell user={user}>
      <div className="stack">
        <div className="spread no-print"><Link className="small" href={`/teach/plan/${l.id}`}>← Plan</Link><div className="row">
          {[1, 2, 3, 4].map(x => <Link key={x} className={'btn small' + (x === v ? ' primary' : '')} aria-current={x === v ? 'page' : undefined} href={url({ v: x })}>Version {x}</Link>)}
          <Link className="btn small" href={url({ answers: !key })}>{key ? 'Show the questions' : 'Show the answers'}</Link><PrintButton label={key ? 'Print the answers' : 'Print the worksheet'} /></div></div>
        <p className="small muted no-print">Four versions, so that neighbours do not have the same questions. The code at the top tells you which answers belong to it.</p>
        <div className="tk-sheet">
          <header><div><div className="eyebrow">{brandOf(user)?.name ?? 'VINC Code'} · Class {l.grade} · Lesson {l.n}</div><h1>{l.title}{key ? ': answers' : ''}</h1></div><span className="mono">{code}</span></header>
          {!key && <p className="tk-name"><span>Name</span><span>Class</span><span>Date</span></p>}
          {key ? <ol className="tk-keys">{items.map((q, i) => <li key={i}><b>{q.answer}</b><span className="small muted">{q.pub.kind === 'tap' ? 'Row 1 is at the top. Column 1 is on the left.' : ''}</span></li>)}</ol>
            : <div className="tk-qs">{items.map((q, i) => <SheetQuestion key={i} n={i + 1} q={q.pub} />)}</div>}
        </div>
      </div>
    </Shell>
  );
}
