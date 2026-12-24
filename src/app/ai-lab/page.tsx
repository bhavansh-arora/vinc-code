import Link from 'next/link';
import type { Metadata } from 'next';
import CrewArt from '@/components/CrewArt';
import { Photo, SoundPic } from '@/components/ailab/Parts';
import { classLabel } from '@/lib/types';
import { sectionsOfTeacher } from '@/lib/data';
import { learner } from '@/lib/learn-access';
import { classLab } from '@/lib/ailab/progress';
import { isSound, item, sceneOf, soundPic } from '@/lib/ailab/missions';
import { LAB_PARTS, MISSIONS, missionKey, OWN } from '@/data/ailab';

export const metadata: Metadata = { title: 'AI Lab' };

export default async function AiLab() {
  const { user, staff, results } = await learner();
  const isDone = (id: string) => !!results.get(missionKey(id))?.solved_at, count = LAB_PARTS.filter(p => isDone(p.id)).length, next = MISSIONS.find(m => !isDone(m.id));
  const classes = user.role === 'teacher' ? sectionsOfTeacher(user.id).map(s => ({ id: s.id, name: classLabel(s), rows: classLab(s.id) })) : [];
  return (
    <div className="stack">
      <section className="card learn-hero"><div className="stack" style={{ gap: 10 }}><div className="eyebrow">AI Lab</div><h1>Train Vinc yourself</h1>
        <p className="muted">Give him examples, train him, and test him. Then find out why a clever computer can still be unfair. The training is real, and it happens on this computer.</p>
        <div className="row">{next ? <Link className="btn primary" href={`/ai-lab/${next.id}`}>▶ {count ? 'Next' : 'Start'}: {next.title}</Link> : <a className="btn primary" href="/ai-lab/own">▶ {OWN.title}</a>}{!staff && <span className="small muted">{count} of {LAB_PARTS.length} done</span>}</div></div>
        <div className="learn-crew" aria-hidden="true"><CrewArt id="vinc" /><CrewArt id="hoot" /><CrewArt id="glitch" /><CrewArt id="pip" /></div></section>
      {staff && <div className="alert info">You see the lab as a student does. Nothing you do here is saved.{user.role === 'teacher' ? ' Your classes are at the bottom of this page.' : ''} Each mission takes about 15 minutes and ends with a question to talk about.</div>}
      <ol className="al-missions">{MISSIONS.map(m => (
        <li key={m.id}><Link href={`/ai-lab/${m.id}`} className={'al-mission' + (isDone(m.id) ? ' done' : '')}><div className="al-cover" aria-hidden="true">{m.cover.map((from, i) => { const it = item(from, i * 3 + m.n, 0); return isSound(from) ? <SoundPic key={i} pic={soundPic(it)} label="" /> : <Photo key={i} scene={sceneOf(from, it.seed)} label="" />; })}</div>
          <div className="stack" style={{ gap: 4 }}><div className="spread"><span className="eyebrow">Mission {m.n}</span>{isDone(m.id) && <span className="badge good">★ Done</span>}</div><h2>{m.title}</h2><p>{m.hook}</p></div></Link></li>))}
        <li className="wide"><a href="/ai-lab/own" className={'al-mission own' + (isDone('own') ? ' done' : '')}><div className="al-ownart" aria-hidden="true"><span>📷</span><span>✏️</span><span>🎤</span></div>
          <div className="stack" style={{ gap: 4 }}><div className="spread"><span className="eyebrow">Free lab</span>{isDone('own') && <span className="badge good">★ Done</span>}</div><h2>{OWN.title}</h2><p>{OWN.hook} Nothing leaves this computer.</p></div></a></li></ol>
      {classes.map(c => { const n = (id: string) => c.rows.filter(r => r.done.includes(id)).length; return (
        <section key={c.id} className="card stack" style={{ gap: 10 }}><div className="card-head" style={{ margin: 0 }}><h2>{c.name}</h2><span className="small muted">Missions finished</span></div>
          <div className="table-wrap"><table className="data al-table"><thead><tr><th>Student</th>{LAB_PARTS.map(p => <th key={p.id} title={p.title}><span aria-hidden="true">{p.icon}</span><span className="al-sr">{p.title}</span></th>)}</tr></thead>
            <tbody>{c.rows.map(r => <tr key={r.id}><td>{r.name}</td>{LAB_PARTS.map(p => <td key={p.id}>{r.done.includes(p.id) ? <span className="al-yes">★<span className="al-sr"> done</span></span> : <span className="muted">·<span className="al-sr"> not yet</span></span>}</td>)}</tr>)}
              <tr className="al-sum"><td>Class</td>{LAB_PARTS.map(p => <td key={p.id}>{n(p.id)}/{c.rows.length}</td>)}</tr></tbody></table></div></section>); })}
    </div>);
}
