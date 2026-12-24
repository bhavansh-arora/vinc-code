import '@/app/teach.css';
import '@/app/steps.css';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Shell from '@/components/Shell';
import PrintButton from '@/components/PrintButton';
import StepBoard from '@/components/steps/StepBoard';
import StepCode from '@/components/steps/StepCode';
import { Tick } from '@/components/teach/Tick';
import { classLabel } from '@/lib/types';
import { requireRole } from '@/lib/auth';
import { canSeeSection, getSection } from '@/lib/data';
import { lessonById } from '@/data/lessons';
import { PARTS, planFor } from '@/lib/teach';
import { STRAND_NAME } from '@/lib/cbse-rules';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> { const l = lessonById((await params).id); return { title: l ? `Plan: ${l.title}` : 'Plan' }; }

export default async function PlanPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ class?: string }> }) {
  const user = await requireRole('admin', 'school', 'teacher'), p = planFor((await params).id); if (!p) notFound();
  const s = getSection(Number((await searchParams).class)), section = s && canSeeSection(user, s) && s.grade === p.lesson.grade ? s : null, cls = section ? `?class=${section.id}` : '';
  const { lesson: l, notes: n, activity: a, predict: q } = p, blocks = l.check.kind === 'blocks', lang = blocks ? 'blocks' as const : 'python' as const, map = 'maps' in l.check ? l.check.maps[0] : null;
  let at = 0; const time = (k: string) => { const x = PARTS.find(y => y.key === k)!, from = at; at += x.minutes; return <div className="tk-time"><b>{from}–{at}</b><span>min</span></div>; };
  const head = (k: string) => <h2>{PARTS.find(y => y.key === k)!.title}</h2>;
  return (
    <Shell user={user}>
      <div className="stack tk-plan">
        <div className="spread no-print"><Link href={`/teach?grade=${l.grade}`} className="small">← Teacher kit</Link><div className="row">{p.prev && <Link className="btn small" href={`/teach/plan/${p.prev}${cls}`}>← Lesson {l.n - 1}</Link>}{p.next && <Link className="btn small" href={`/teach/plan/${p.next}${cls}`}>Lesson {l.n + 1} →</Link>}</div></div>
        <div className="spread"><div><div className="eyebrow">{section ? classLabel(section) : `Class ${l.grade}`} · Lesson {l.n} of 12 · 40 minutes · {blocks ? 'Blocks' : 'Python'}</div><h1>{l.title}</h1><p>Students can <b>{n.can}</b>.</p></div>
          <div className="row no-print"><Link className="btn primary" href={`/teach/show/${l.id}`}>Start projector mode</Link><Link className="btn" href={`/teach/worksheet/${l.id}`}>Worksheet</Link><PrintButton label="Print the plan" className="btn" /></div></div>

        <section className="card tk-ready">
          <div><h2>Before the lesson</h2><ul className="tk-check"><li>{blocks ? 'One tablet or computer for two students is enough.' : 'One computer for two students. Python loads from the internet the first time.'}</li>{a.need.filter(x => x !== 'Nothing').map(x => <li key={x}>{x}</li>)}<li>Slips of paper for the exit question</li></ul></div>
          <div><h2>Words</h2><dl className="tk-dl">{n.words.map(([w, m]) => <div key={w}><dt>{w}</dt><dd>{m}</dd></div>)}</dl></div>
        </section>

        <section className="card tk-part">{time('warm')}<div>{head('warm')}<p><b>{a.icon} {a.title}</b> · {a.group}</p><p className="tk-today"><b>Today:</b> {n.twist}</p><ol>{a.steps.map(x => <li key={x}>{x}</li>)}</ol><p className="small muted">{a.minutes > PARTS[0].minutes ? `The full activity takes about ${a.minutes} minutes. Today, play one round only. ` : ''}{a.cards && <Link href="/teach/cards" className="no-print">Print command cards</Link>}</p></div></section>

        <section className="card tk-part">{time('show')}<div>{head('show')}
          {l.explain.map(x => <p key={x}><Tick text={x} /></p>)}
          {l.example && <div className="tk-code"><StepCode code={l.example.code} lang={lang} />{l.example.note && <p className="small muted"><Tick text={l.example.note} /></p>}</div>}
          {q && <><h3>Predict before you run</h3><p>{q.pub.kind === 'tap' ? 'Show the board and the program. Everybody points to the square where Vinc will stop.' : q.pub.ask} Then run it.</p>
            <div className={'tk-pair' + (q.pub.kind === 'choice' ? ' nomap' : '')}>{q.pub.kind !== 'choice' && <StepBoard map={q.pub.map} truth={Array.isArray(q.answer) ? { r: q.answer[0], c: q.answer[1] } : null} label="Board with the answer marked" />}<StepCode code={q.pub.code} lang={q.pub.lang} /></div>
            {q.pub.kind !== 'tap' && <ol className="tk-qopts">{q.pub.options.map((o, i) => <li key={i} className={i === q.answer ? 'right' : ''}><b>{'ABCDEF'[i]}</b><pre>{o}</pre></li>)}</ol>}
            <p className="tk-key"><b>Answer:</b> {q.pub.kind === 'tap' ? 'the marked square. ' : `${'ABCDEF'[q.answer as number]}. `}<Tick text={q.why} /></p></>}
        </div></section>

        <section className="card tk-part">{time('code')}<div>{head('code')}
          <p><Tick text={l.task} /></p>
          <div className={'tk-pair' + (map ? '' : ' nomap')}>{map && <StepBoard map={map} label="The board of this lesson" />}<div><p className="small muted">One right answer{blocks ? `, with ${p.par} blocks` : ''}</p><StepCode code={l.solution.trimEnd()} lang={lang} /></div></div>
          <h3>What you may see, and what to say</h3><div className="tk-see"><p><b>You see:</b> {n.see}</p><p><b>You say:</b> “{n.say}”</p></div>
          <h3>If somebody is stuck, give one hint at a time</h3><ol>{l.hints.map(x => <li key={x}><Tick text={x} /></li>)}</ol>
          {p.idea && <p className="small muted">For this idea ({p.idea.name.toLowerCase()}): <Tick text={p.idea.tip} /></p>}
          <h3>For students who finish early</h3><ul>{blocks && <li>Can you do it with fewer blocks? Three stars need {p.par} or fewer.</li>}<li>Play the 💎 steps of this level: Predict, Build and Change.{p.change ? <> The Change step says: <Tick text={p.change} /></> : ''}</li>{p.more.length > 0 && <li>Try another level about the same idea: {p.more.map(m => m.title).join(', ')}.</li>}<li>Be a helper: ask questions, and keep your hands off the keyboard.</li></ul>
          {section && <p className="no-print"><Link className="btn small" href={`/classes/${section.id}/help`}>See who is stuck in {classLabel(section)}</Link></p>}
        </div></section>

        <section className="card tk-part">{time('talk')}<div>{head('talk')}<p><b>{n.talk}</b></p><ul>{a.ask.map(x => <li key={x}>{x}</li>)}</ul></div></section>
        <section className="card tk-part">{time('exit')}<div>{head('exit')}<p>Each student writes the answer on a slip of paper.</p><p><b>{n.exit[0]}</b></p><p className="tk-key"><b>Answer:</b> {n.exit[1]}</p><p className="small muted">Sort the slips into three piles: got it, nearly, not yet. Start the next lesson with the &quot;nearly&quot; pile.</p></div></section>

        <section className="card tk-ready"><div><h2>If there is no computer today</h2><p>Play the full activity (about {a.minutes} minutes), then do the <Link href={`/teach/worksheet/${l.id}`}>worksheet</Link> in pairs. Make it harder: {a.harder}</p></div>
          <div className="no-print"><h2>After the lesson</h2><p>{section ? <>Add it to the class record of {classLabel(section)}, so the hours count towards {STRAND_NAME.ct.toLowerCase()}.</> : 'Add the lesson to your class record, so that the hours are counted.'}</p>{section && <Link className="btn small" href={`/classes/${section.id}/cbse?taught=${l.id}#add`}>Add to the class record</Link>}</div></section>
      </div>
    </Shell>
  );
}
