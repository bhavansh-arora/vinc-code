import '@/app/steps.css';
import '@/app/teach.css';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import Shell from '@/components/Shell';
import Refresh from '@/components/teach/Refresh';
import StepCode from '@/components/steps/StepCode';
import { Empty, Stat, when } from '@/components/ui';
import { requireRole } from '@/lib/auth';
import { canSeeSection, getSection } from '@/lib/data';
import { STUCK_AT, classHelp, nextLesson } from '@/lib/stuck';
import { ROLE_HOME, classLabel } from '@/lib/types';

export const metadata: Metadata = { title: 'Who needs help' };
const ago = (iso: string) => { const m = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000)); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.floor(m / 60)} h ago` : `${Math.floor(m / 1440)} ${Math.floor(m / 1440) === 1 ? 'day' : 'days'} ago`; };

export default async function HelpPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole('admin', 'school', 'teacher'), section = getSection(Number((await params).id)); if (!section) notFound();
  if (!canSeeSection(user, section)) redirect(ROLE_HOME[user.role]);
  const h = classHelp(section.id, section.grade), next = nextLesson(section.id, section.grade);
  return (
    <Shell user={user}>
      <div className="stack">
        <div className="spread"><div><Link href={`/classes/${section.id}`} className="small">← {classLabel(section)}</Link><h1 style={{ marginTop: 8 }}>Who needs help</h1><p className="muted">Keep this page open while the class is coding. A student appears here after {STUCK_AT} runs of a level that did not work, and disappears as soon as it does.</p></div><Refresh /></div>
        <div className="stats"><Stat label="Stuck" value={h.stuck.length} hint={h.stuck.some(s => s.live) ? `${h.stuck.filter(s => s.live).length} in the last 15 minutes` : 'in the last 14 days'} /><Stat label="Getting on well" value={h.fine} /><Stat label="Ready for more" value={h.ahead.length} hint="all 12 lessons done" /><Stat label="Not seen lately" value={h.quiet.length} hint="no work for a week" /></div>

        {h.together.length > 0 && <section className="card stack" style={{ gap: 12 }}><h2>Stop the class and look at this together</h2>{h.together.map(t => <div key={t.level} className="tk-group"><div><b>{t.title}</b><p>{t.names.join(', ')}</p><p className="tk-saybox">Say: “{t.say}”</p></div>{t.plan && <Link className="btn small" href={`/teach/show/${t.plan}`}>Show it on the projector</Link>}</div>)}</section>}

        <section className="card stack" style={{ gap: 12 }}><h2>One by one</h2>
          {h.stuck.length ? <ul className="tk-stuck">{h.stuck.map(s => (
            <li key={s.student} className={s.live ? 'live' : ''}>
              <div className="tk-who"><b>{s.name}</b>{s.live && <span className="badge warn">Now</span>}<span className="small muted">{s.tries} tries · {ago(s.at)}</span></div>
              <p>{s.title}{s.what ? `, ${s.what} step` : ''}{s.idea ? <span className="small muted"> · {s.idea}</span> : ''}</p>
              {s.message && <p className="small"><b>Vinc told them:</b> {s.message}</p>}
              <p className="tk-saybox">Say: “{s.say}”</p>
              {s.code && <details className="more"><summary>See their program</summary><StepCode code={s.code} lang={s.lang} /></details>}
              <div className="row"><Link className="btn small" href={s.href}>Open this level</Link>{s.plan && <Link className="btn small" href={`/teach/plan/${s.plan}?class=${section.id}`}>Lesson plan</Link>}</div>
            </li>))}</ul> : <Empty>Nobody is stuck. {next ? <>Next lesson for this class: <Link href={`/teach/plan/${next.id}?class=${section.id}`}>{next.n}. {next.title}</Link>.</> : ''}</Empty>}
        </section>

        <div className="grid-2">
          <section className="card stack" style={{ gap: 10 }}><h2>Ready for more</h2>{h.ahead.length ? <><p>{h.ahead.map(k => k.name).join(', ')}</p><p className="small muted">Ask them to help a friend, or let them build a level in <Link href="/studio">Vinc Studio</Link>.</p></> : <p className="muted">Nobody has finished all 12 lessons yet.</p>}</section>
          <section className="card stack" style={{ gap: 10 }}><h2>Not seen lately</h2>{h.quiet.length ? <><ul className="tk-quiet">{h.quiet.map(k => <li key={k.id}>{k.name}<span className="small muted">{k.last ? `last seen ${when(k.last)}` : 'has not started'}</span></li>)}</ul><p className="small muted">They may have forgotten the password. You can reset it on the class page.</p></> : <p className="muted">Everybody has worked in the last week.</p>}</section>
        </div>
      </div>
    </Shell>
  );
}
