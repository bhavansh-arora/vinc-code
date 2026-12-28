'use client';
import { useState } from 'react';
import Link from 'next/link';
import Mark from './brand/Mark';
import type { Brand } from '@/lib/brand';

export interface SchoolRow { id: number; name: string; code: string; city: string | null; teachers: number; students: number; state: 'on' | 'setup' | 'off'; demo: boolean; brand: Brand | null }
const STATE = { on: ['Running', 'good'], setup: ['Setting up', 'warn'], off: ['Switched off', 'bad'] } as const;

/** All schools, one line each. With many schools a search box finds the right one. */
export default function SchoolList({ rows }: { rows: SchoolRow[] }) {
  const [find, setFind] = useState(''), f = find.trim().toLowerCase(), list = rows.filter(r => !f || `${r.name} ${r.city ?? ''} ${r.code}`.toLowerCase().includes(f));
  return (
    <div className="stack" style={{ gap: 12 }}>
      {rows.length > 5 && <input className="input" type="search" aria-label="Find a school" placeholder="Find a school by name, city or code" value={find} onChange={e => setFind(e.target.value)} />}
      <ul className="slist">{list.map(r => <li key={r.id}><Link href={`/admin/schools/${r.id}`}><Mark brand={r.brand} /><span className="slist-name"><b>{r.name}</b><span className="small muted">{[r.city, r.code].filter(Boolean).join(' · ')}</span></span>
        <span className="slist-n"><b>{r.students}</b> student{r.students === 1 ? '' : 's'}</span><span className="slist-n"><b>{r.teachers}</b> teacher{r.teachers === 1 ? '' : 's'}</span><span className={'badge ' + (r.demo ? 'plain' : STATE[r.state][1])}>{r.demo ? 'Sales demo' : STATE[r.state][0]}</span><span aria-hidden="true">›</span></Link></li>)}</ul>
      {!list.length && <p className="muted">No school matches “{find}”.</p>}
    </div>
  );
}
