import Link from 'next/link';
import type { Metadata } from 'next';
import ActionForm from '@/components/ActionForm';
import Tabs from '@/components/Tabs';
import { Bar, Empty, Fold, ScoreBadge, Stars, Stat, pct, when } from '@/components/ui';
import { requireRole } from '@/lib/auth';
import { childrenOfParent, lessonProgressOf } from '@/lib/data';
import { lessonsForGrade } from '@/data/lessons';
import { linkChildAction } from './actions';
import { certProgressOf } from '@/lib/certificates';
import '@/app/cbse.css';
import { studentLab } from '@/lib/ailab/progress';
import { LAB_PARTS, missionById } from '@/data/ailab';
import SkillMeters from '@/components/learn/SkillMeters';
import { minutesOf, projectStatus, projectsOf, rubricTotal, skillsOfStudent } from '@/lib/cbse';
import { STRAND_NAME, strandsFor } from '@/lib/cbse-rules';
import { RUBRIC_MAX, projectById } from '@/data/projects';
import { KIND_ICON, KIND_NAME } from '@/lib/studio';
import { isLive, itemsOf } from '@/lib/studio-db';
import { conceptViews, practiceWeek } from '@/lib/practice';
import ConceptList from '@/components/steps/ConceptList';
import CertificateProgress from '@/components/CertificateProgress';

export const metadata: Metadata = { title: 'My children' };

export default async function ParentHome() {
  const user = await requireRole('parent');
  const kids = childrenOfParent(user.id);
  return (
    <div className="stack">
      <div><h1>Hello, {user.name.split(' ')[0]}!</h1><p className="muted">How your {kids.length === 1 ? 'child is' : 'children are'} doing with coding.</p></div>
      {kids.length ? kids.map(k => {
        const h = k.home;
        const kidLessons = lessonsForGrade(h.grade), kp = lessonProgressOf(k.id), lessonsDone = kidLessons.filter(l => kp.get(l.id)?.passed_at).length;
        const finished = h.assignments.filter(a => a.score !== null), todo = h.assignments.filter(a => a.score === null);
        const avg = finished.length ? finished.reduce((t, a) => t + a.score! / a.max_score!, 0) / finished.length * 100 : null;
        const mins = minutesOf(k.id), projects = projectsOf(k.id).filter(w => projectById(w.project_id));
        const made = itemsOf(k.id).filter(isLive);
        const lab = studentLab(k.id), lastLab = lab.map(d => missionById(d.id)).find(Boolean);
        const recent = h.levels.filter(l => l.stars > 0).slice(-5).reverse();
        const first = k.name.split(' ')[0], days = practiceWeek(k.id).filter(d => d.done).length, certs = certProgressOf(k.id);
        const summary = [kidLessons.length > 0 && `${first} has finished ${lessonsDone} of ${kidLessons.length} lessons`, days ? `practised on ${days} of the last 7 days` : 'has not practised in the last 7 days', todo.length > 0 ? `has ${todo.length} assessment${todo.length === 1 ? '' : 's'} to do` : 'has no work waiting'].filter(Boolean) as string[];
        return (
          <section className="card stack" style={{ gap: 18 }} key={k.id}>
            <div><div className="eyebrow">Class {h.grade}{h.section ? ` · Section ${h.section.name}` : ''}{k.school_name ? ` · ${k.school_name}` : ''}</div><h2>{k.name}</h2><p style={{ marginTop: 6, fontSize: '1.05rem' }}>{summary.slice(0, -1).join(', ')} and {summary.at(-1)}.</p></div>
            {kidLessons.length > 0 && <Bar value={lessonsDone / kidLessons.length * 100} label="lessons done" />}
            <div className="stats">
              <Stat label="Lessons" value={`${lessonsDone} / ${kidLessons.length}`} /><Stat label="Stars" value={`★ ${kidLessons.reduce((t, l) => t + (kp.get(l.id)?.stars ?? 0), 0) + h.totalStars}`} /><Stat label="Average score" value={pct(avg)} hint={`${finished.length} assessment${finished.length === 1 ? '' : 's'} done`} /><Stat label="Practice days" value={`${days} of 7`} hint="last 7 days" />
            </div>
            {lastLab && <div className="alert info"><span>🍽️ <b>Ask at dinner:</b> {lastLab.talk} <span className="muted">What they learned: {lastLab.idea}</span></span></div>}
            <Tabs label={`About ${first}`} tabs={[{ id: `skills-${k.id}`, label: 'Skills' }, { id: `results-${k.id}`, label: 'Results', count: finished.length }, { id: `made-${k.id}`, label: 'Made and learned', count: made.length }, { id: `cert-${k.id}`, label: 'Certificates' }]}>
              <div className="stack" style={{ gap: 18 }}>
                <SkillMeters skills={skillsOfStudent(k.id)} />
                <div className="stack" style={{ gap: 8 }}><h3>Coding ideas</h3><p className="small muted">From daily practice. Five questions take about five minutes.</p><ConceptList list={conceptViews(k.id)} tips /></div>
                <p className="small muted">Learning time on VINC Code this school year: {strandsFor(h.grade).map(s => `${STRAND_NAME[s].toLowerCase()} ${mins[s]} min`).join(', ')}.</p></div>
              <div className="stack" style={{ gap: 14 }}>
                {h.assignments.length ? <div className="table-wrap"><table className="data"><tbody>{h.assignments.map(a => (
                  <tr key={a.id}><td>{a.assessment?.title}<br /><span className="small muted">{a.score !== null ? `Handed in ${when(a.submitted_at)}` : a.due_at ? `Due ${when(a.due_at)}` : 'Not taken yet'}</span></td>
                    <td className="num">{a.score !== null ? `${a.score} / ${a.max_score}` : '—'}</td><td className="num"><ScoreBadge value={a.score !== null ? a.score / a.max_score! * 100 : null} /></td></tr>
                ))}</tbody></table></div> : <p className="small muted">The teacher has not given any assessments yet.</p>}
                {projects.map(w => <p key={w.project_id} className="small"><b>Project: {projectById(w.project_id)!.title}</b> · {w.marked_at ? `${rubricTotal(w.rubric)} of ${RUBRIC_MAX}` : projectStatus(w).toLowerCase()}{w.marked_at && w.feedback ? ` · "${w.feedback}"` : ''}</p>)}
                {recent.length > 0 && <div><h3 style={{ marginBottom: 8 }}>Recently finished levels</h3><div className="table-wrap"><table className="data"><tbody>{recent.map(l => <tr key={l.id}><td className="mono small">{l.id}</td><td>{l.name}</td><td className="num"><Stars n={l.stars} /></td></tr>)}</tbody></table></div></div>}</div>
              <div className="stack" style={{ gap: 18 }}>
                <div><h3 style={{ marginBottom: 8 }}>Made in Vinc Studio</h3>{made.length ? <div className="cert-chips">{made.map(i => <a key={i.id} className="cert-chip" href={`/studio/${i.id}`}>{KIND_ICON[i.kind]} <b>{i.live_title}</b> <span className="small muted">{KIND_NAME[i.kind]}</span></a>)}</div> : <p className="small muted">Nothing shared with the class yet.</p>}</div>
                <div className="stack" style={{ gap: 8 }}><h3>AI Lab</h3>
                  {lab.length ? <><p className="small muted">{lab.length} of {LAB_PARTS.length} parts finished. In each one your child trains a small AI, sees it fail, and repairs it.</p>
                    <div className="cert-chips">{LAB_PARTS.filter(p => lab.some(d => d.id === p.id)).map(p => <span key={p.id} className="cert-chip">{p.icon} <b>{p.title}</b></span>)}</div></>
                    : <p className="small muted">Not started yet. In the AI Lab children train a small AI themselves and find out why it can be wrong or unfair. Each mission takes about 15 minutes.</p>}
                  <p className="small muted">Photos, drawings and sounds that your child uses in the lab never leave their computer, so we cannot show them here.</p></div></div>
              {certs.length ? <CertificateProgress list={certs} grade={h.grade} you={false} /> : <p className="small muted">No certificates yet.</p>}
            </Tabs>
          </section>
        );
      }) : <Empty>No child is linked to your account yet. Add one with their family code below.</Empty>}
      <Fold title={kids.length ? '+ Link another child' : 'Link your child'} open={!kids.length}>
        <p className="small muted">Each child finds a six-letter family code on their home page, under “For my parents”.</p>
        <ActionForm action={linkChildAction} submit="Link child" className="form-grid">
          <div className="field"><label htmlFor="code">Family code</label><input className="input mono" id="code" name="code" required maxLength={6} placeholder="e.g. BCAVC5" autoCapitalize="characters" autoComplete="off" /></div>
        </ActionForm>
      </Fold>
    </div>
  );
}
