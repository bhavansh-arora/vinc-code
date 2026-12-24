import Link from 'next/link';
import type { Metadata } from 'next';
import CrewArt from '@/components/CrewArt';
import SkillMeters from '@/components/learn/SkillMeters';
import { Bar } from '@/components/ui';
import { learner } from '@/lib/learn-access';
import { chapterProgress, projectStatus, projectsOf, skillsOfStudent } from '@/lib/cbse';
import { moduleItems, modulesForGrade } from '@/data/ai';
import { PROJECTS_A_YEAR, projectsForGrade } from '@/data/projects';

export const metadata: Metadata = { title: 'Think Lab' };

export default async function ThinkLab({ searchParams }: { searchParams: Promise<{ grade?: string }> }) {
  const { user, staff, grade: own, results } = await learner();
  const ask = Number((await searchParams).grade), max = staff ? 8 : own;
  const grade = Number.isInteger(ask) && ask >= 3 && ask <= max ? ask : staff ? 3 : own;
  const chapters = chapterProgress(grade, results), mods = modulesForGrade(grade), projects = projectsForGrade(grade);
  const solved = chapters.reduce((t, c) => t + c.done, 0), total = chapters.reduce((t, c) => t + c.c.puzzles.length, 0);
  const next = chapters.find(c => c.done > 0 && c.done < c.c.puzzles.length) ?? chapters.find(c => c.done < c.c.puzzles.length);
  const work = new Map(user.role === 'student' ? projectsOf(user.id).map(w => [w.project_id, w]) : []);
  return (
    <div className="stack">
      <section className="card learn-hero">
        <div className="stack" style={{ gap: 10 }}>
          <div className="eyebrow">Think Lab · Class {grade}</div>
          <h1>Think like a problem solver</h1>
          <p className="muted">Puzzles that go with every chapter of your Maths book{grade >= 6 ? ', hands-on AI labs, and projects about real problems' : ''}. No chapter is locked: play the one your class is on.</p>
          <div className="row">{next && <Link className="btn primary" href={`/learn/ct/${grade}-${next.c.n}`}>▶ Chapter {next.c.n}: {next.c.title}</Link>}</div>
          {max > 3 && <div className="row grade-tabs" aria-label="Class">{Array.from({ length: max - 2 }, (_, i) => i + 3).map(g => <Link key={g} href={`/learn?grade=${g}`} aria-current={g === grade ? 'page' : undefined}>Class {g}</Link>)}</div>}
        </div>
        <div className="learn-crew" aria-hidden="true"><CrewArt id="hoot" /><CrewArt id="loopa" /><CrewArt id="pocket" /><CrewArt id="pip" /></div>
      </section>
      {staff && <div className="alert info">You are looking at the Think Lab as a student sees it. Your answers are checked but not saved. Answers and lesson plans are on the <Link href="/cbse">CBSE page</Link>.</div>}
      {user.role === 'student' && <section className="card stack" style={{ gap: 12 }}><div className="card-head" style={{ margin: 0 }}><h2>My thinking skills</h2><span className="small muted">From your puzzles and game levels</span></div><SkillMeters skills={skillsOfStudent(user.id)} /></section>}
      <section className="stack" style={{ gap: 12 }} id="puzzles">
        <div className="spread"><h2>🧩 Thinking puzzles</h2><div style={{ minWidth: 200 }}><Bar value={total ? solved / total * 100 : 0} label="puzzles solved" /><span className="small muted">{solved} of {total} solved</span></div></div>
        <div className="chapter-grid">{chapters.map(({ c, stars, done }) => (
          <Link key={c.n} href={`/learn/ct/${grade}-${c.n}`} className={'chapter-card' + (done === c.puzzles.length ? ' full' : '')}>
            <span className="n">{c.n}</span><b>{c.title}</b><span className="stars" aria-label={`${done} of ${c.puzzles.length} solved`}>{stars.map((s, i) => <i key={i} className={s ? '' : 'off'}>★</i>)}</span>
          </Link>))}</div>
      </section>
      {mods.length > 0 ? (
        <section className="stack" style={{ gap: 12 }} id="ai">
          <div className="spread"><h2>🤖 Artificial intelligence</h2><Link className="btn small" href="/ai-lab">Open the AI Lab: train Vinc yourself</Link></div>
          <div className="grid-2">{mods.map(m => { const items = moduleItems(m), d = items.filter(i => results.get(i)?.solved_at).length; return (
            <Link key={m.id} href={`/learn/ai/${m.id}`} className="card module-card"><div className="eyebrow">Module {m.n} · 5 hours</div><h3>{m.title}</h3><p className="small muted">{m.focus}</p><span className="small">Lab: {m.labs.map(l => l.title).join(', ')}</span><Bar value={d / items.length * 100} label="module done" /></Link>); })}</div>
        </section>
      ) : <div className="alert info">AI modules and projects start in Class 6. You can already train Vinc yourself in the <Link href="/ai-lab">AI Lab</Link>.</div>}
      {projects.length > 0 && (
        <section className="stack" style={{ gap: 12 }} id="projects">
          <div className="spread"><h2>🛠️ Projects</h2><span className="small muted">Do {PROJECTS_A_YEAR} this year. Your teacher helps you choose.</span></div>
          <div className="grid-3">{projects.map(p => { const st = projectStatus(work.get(p.id)); return (
            <Link key={p.id} href={`/learn/project/${p.id}`} className="card module-card"><div className="spread"><span style={{ fontSize: '1.8rem' }} aria-hidden="true">{p.icon}</span>{user.role === 'student' && <span className={'badge ' + (st === 'Marked' ? 'good' : st === 'Not started' ? 'plain' : 'warn')}>{st}</span>}</div><h3>{p.title}</h3><p className="small">{p.question}</p><span className="small muted">{p.subjects.join(' · ')} · 20 hours</span></Link>); })}</div>
        </section>
      )}
    </div>
  );
}
