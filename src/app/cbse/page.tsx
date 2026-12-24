import '@/app/cbse.css';
import Link from 'next/link';
import type { Metadata } from 'next';
import Shell from '@/components/Shell';
import PuzzleShow, { OptionText } from '@/components/learn/PuzzleShow';
import RubricTable from '@/components/learn/RubricTable';
import SchoolHours from '@/components/learn/SchoolHours';
import { requireRole } from '@/lib/auth';
import { sectionsOfSchool, sectionsOfTeacher } from '@/lib/data';
import { CBSE_LINKS, STRAND_NAME, TARGET_HOURS, strandsFor } from '@/lib/cbse-rules';
import { PUZZLES, SKILL_INFO, SKILL_LIST, chaptersForGrade, rightAnswerText } from '@/data/ct';
import { modulesForGrade, sessionPlan } from '@/data/ai';
import { projectsForGrade } from '@/data/projects';
import { levelsOfGrade } from '@/lib/cbse-levels';

export const metadata: Metadata = { title: 'CBSE CT and AI' };

/** The curriculum map for staff: what the framework asks, and where it is in VINC Code. With all answers. */
export default async function CbsePage({ searchParams }: { searchParams: Promise<{ grade?: string }> }) {
  const user = await requireRole('admin', 'school', 'teacher', 'sales');
  const sections = user.role === 'teacher' ? sectionsOfTeacher(user.id) : user.role === 'school' ? sectionsOfSchool(user.schoolId!) : [];
  const ask = Number((await searchParams).grade), g = Number.isInteger(ask) && ask >= 3 && ask <= 8 ? ask : sections[0]?.grade ?? 3;
  const chapters = chaptersForGrade(g), mods = modulesForGrade(g), projects = projectsForGrade(g), target = TARGET_HOURS(g), levels = levelsOfGrade(g);
  return (
    <Shell user={user}>
      <div className="stack">
        <div><div className="eyebrow">CBSE CT and AI curriculum, Classes 3 to 8</div><h1>Where it all fits</h1><p className="muted" style={{ maxWidth: '75ch' }}>CBSE&apos;s 2026–27 framework asks for four thinking skills in Classes 3 to 8, and adds artificial intelligence and projects from Class 6. This page shows what VINC Code offers for each part, with answers and lesson plans.</p></div>
        {sections.length > 0 && <section className="card"><div className="card-head"><h2>{user.role === 'teacher' ? 'My class records' : 'Class records'}</h2><span className="small muted">Hours taught this school year</span></div><SchoolHours sections={sections} /></section>}
        <div className="row grade-tabs" aria-label="Class">{[3, 4, 5, 6, 7, 8].map(x => <Link key={x} href={`/cbse?grade=${x}`} scroll={false} aria-current={x === g ? 'page' : undefined}>Class {x}</Link>)}</div>
        <section className="card stack" style={{ gap: 12 }}><h2>Class {g} at a glance</h2>
          <div className="stats">{strandsFor(g).map(s => <div className="stat" key={s}><span className="label">{STRAND_NAME[s]}</span><span className="value">{target[s]} h</span><span className="hint">{s === 'ct' ? `${chapters.length} chapters, ${PUZZLES.filter(p => p.grade === g).length} puzzles` : s === 'ai' ? `${mods.length} modules of 5 hours` : `2 projects of 20 hours, ${projects.length} to choose from`}</span></div>)}</div>
          <p className="small muted">{g <= 5 ? 'CBSE places these 50 hours inside Maths and The World Around Us.' : 'CBSE suggests 100 hours a year: 40 for computational thinking, 20 for AI and 40 for projects.'} Hours are CBSE&apos;s suggestion. How long VINC&apos;s activities take depends on your class, so log what you really teach.</p>
          <div className="row"><a className="btn small" href={CBSE_LINKS.framework} target="_blank" rel="noreferrer">CBSE framework (PDF)</a><a className="btn small" href={CBSE_LINKS.handbook(g, 'SH')} target="_blank" rel="noreferrer">Class {g} student handbook</a><a className="btn small" href={CBSE_LINKS.handbook(g, 'TH')} target="_blank" rel="noreferrer">Class {g} teacher handbook</a></div></section>
        <section className="card stack" style={{ gap: 12 }}><h2>The four thinking skills</h2><div className="table-wrap"><table className="data"><thead><tr><th>Skill</th><th>What it means</th><th className="num">Puzzles</th><th>Game levels that practise it</th></tr></thead><tbody>{SKILL_LIST.map(k => <tr key={k}><td><b>{SKILL_INFO[k].icon} {SKILL_INFO[k].name}</b></td><td className="small">{SKILL_INFO[k].what}</td><td className="num">{PUZZLES.filter(p => p.grade === g && p.skill === k).length}</td><td className="small">{levels.filter(l => l.skill === k).map(l => l.title).join(', ') || '—'}</td></tr>)}</tbody></table></div></section>
        <section className="card stack" style={{ gap: 4 }}><div className="card-head"><h2>Puzzles by Maths chapter, with answers</h2><Link className="btn small" href={`/learn?grade=${g}`}>See it as a student</Link></div>
          {chapters.map(c => <details key={c.n} className="more"><summary>{c.n}. {c.title}</summary>{c.puzzles.map(p => <div key={p.id} className="key-puzzle"><span className="small muted">{SKILL_INFO[p.skill].icon} {SKILL_INFO[p.skill].name}{p.challenge ? ' · challenge' : ''}</span><b>{p.prompt}</b>{p.show && <div className="lc-show"><PuzzleShow show={p.show} /></div>}{p.kind === 'mcq' && !p.options![0].startsWith('@') && <span className="small">Choices: {p.options!.join(' / ')}</span>}<span className="small"><b>Answer:</b> <OptionText o={rightAnswerText(p)} size={14} /> · {p.explain}</span></div>)}</details>)}</section>
        {mods.length > 0 && <section className="card stack" style={{ gap: 4 }}><h2>AI modules, with lesson plans</h2>{mods.map(m => <details key={m.id} className="more"><summary>{m.n}. {m.title}</summary><div className="stack" style={{ gap: 8, paddingBottom: 12 }}><p className="small">{m.focus}</p><ol className="steps small">{sessionPlan(m).map(s => <li key={s.title}><b>{s.title}.</b> {s.what}</li>)}</ol><div className="small"><b>Quiz answers</b><ol className="steps">{m.quiz.map(p => <li key={p.id}>{p.prompt} <b>{rightAnswerText(p)}</b></li>)}</ol></div><div><Link className="btn small" href={`/learn/ai/${m.id}`}>Open the module</Link></div></div></details>)}</section>}
        {projects.length > 0 && <section className="card stack" style={{ gap: 12 }}><h2>Projects and rubric</h2>{projects.map(p => <div key={p.id} className="spread"><div><b>{p.icon} {p.title}</b><br /><span className="small muted">{p.question} · {p.subjects.join(', ')}</span></div><Link className="btn small" href={`/learn/project/${p.id}`}>Open</Link></div>)}<RubricTable /></section>}
        <p className="small muted">VINC Code is made by VINC Deeptech. It is not affiliated with or approved by CBSE. The hours, skills, chapter names and module names follow the published framework and student handbooks; the puzzles, labs, activities and projects are our own.</p>
      </div>
    </Shell>
  );
}
