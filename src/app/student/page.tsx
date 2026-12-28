import Link from 'next/link';
import type { Metadata } from 'next';
import VincArt from '@/components/VincArt';
import Tabs from '@/components/Tabs';
import { Bar, Empty, ScoreBadge, Stars, Todo, when } from '@/components/ui';
import { requireRole } from '@/lib/auth';
import { lessonProgressOf, studentHome } from '@/lib/data';
import { lessonsForGrade } from '@/data/lessons';
import CrewArt from '@/components/CrewArt';
import { crewFor } from '@/lib/crew';
import { rankOf } from '@/lib/xp';
import { xpOf } from '@/lib/steps-db';
import { conceptViews, practiceToday, practiceWeek } from '@/lib/practice';
import ConceptList from '@/components/steps/ConceptList';
import { WeekDots } from '@/components/steps/PracticePlayer';
import { BRIDGE } from '@/data/bridge';
import { ADVENTURE } from '@/data/adventure';
import { q } from '@/lib/db';
import { myWeek, teamOf } from '@/lib/league/league';
import { themeOf, weekOf } from '@/lib/league/rules';
import { certProgressOf } from '@/lib/certificates';
import '@/app/cbse.css';
import SkillMeters from '@/components/learn/SkillMeters';
import { studentLab } from '@/lib/ailab/progress';
import { LAB_PARTS, MISSIONS } from '@/data/ailab';
import { chapterProgress, resultsOf, skillsOfStudent } from '@/lib/cbse';
import { itemsOf, isLive, gallery } from '@/lib/studio-db';
import CertificateProgress from '@/components/CertificateProgress';

export const metadata: Metadata = { title: 'Home' };

export default async function StudentHome() {
  const user = await requireRole('student');
  const h = studentHome(user);
  const fam = q.get<{ family_code: string | null }>('SELECT family_code FROM users WHERE id = ?', user.id)?.family_code;
  const done = h.levels.filter(l => l.stars > 0).length;
  const todo = h.assignments.filter(a => a.score === null);
  const finished = h.assignments.filter(a => a.score !== null);
  const myLessons = lessonsForGrade(h.grade);
  const lp = lessonProgressOf(user.id);
  const lessonsDone = myLessons.filter(l => lp.get(l.id)?.passed_at).length;
  const nextLesson = myLessons.find(l => !lp.get(l.id)?.passed_at);
  const xp = xpOf(user.id, [...lp.values()].map(r => [r.lesson_id, r.stars] as [string, number])), rank = rankOf(xp);
  const lessonStars = myLessons.reduce((t, l) => t + (lp.get(l.id)?.stars ?? 0), 0);
  const junior = h.grade <= 4, lessonHref = (id: string) => `/play/${id}`;
  const certs = certProgressOf(user.id);
  const lab = studentLab(user.id), labNext = MISSIONS.find(m => !lab.some(d => d.id === m.id));
  const chapters = chapterProgress(h.grade, resultsOf(user.id)), puzzlesDone = chapters.reduce((t, c) => t + c.done, 0), puzzlesAll = chapters.reduce((t, c) => t + c.c.puzzles.length, 0);
  const advDone = ADVENTURE.filter(l => lp.get(l.id)?.passed_at).length, nextAdv = ADVENTURE.find(l => !lp.get(l.id)?.passed_at);
  const made = itemsOf(user.id), back = made.find(i => i.status === 'returned'), shared = made.filter(isLive).length, classmates = user.sectionId ? gallery(user.sectionId, user.id).filter(c => !c.mine) : [], fresh = classmates.filter(c => !c.mineDone).length;
  const practice = practiceToday(user.id, false), ideas = conceptViews(user.id), leftToday = practice.items.filter(i => i.a === null).length;
  const team = user.sectionId ? teamOf(user.sectionId) : null, myLeague = myWeek(user.id, h.grade), leagueWeek = themeOf(weekOf());
  const nextBridge = BRIDGE.find(l => !lp.get(l.id)?.passed_at), bridgeDone = BRIDGE.filter(l => lp.get(l.id)?.passed_at).length;
  const first = nextLesson ? <Link className="btn primary big" href={lessonHref(nextLesson.id)}>▶ {junior ? 'Play' : 'Lesson'} {nextLesson.n}: {nextLesson.title}</Link> : <Link className="btn primary big" href="/play">▶ {junior ? 'Open the world map' : 'Play Adventure'}</Link>;
  return (
    <div className="stack">
      <section className="card sh-hero">
        <div className="stack" style={{ gap: 14 }}>
          <div><div className="eyebrow">Class {h.grade}{h.section ? ` · Section ${h.section.name}` : ''}</div><h1>Hi {user.name.split(' ')[0]}! Ready to code?</h1></div>
          <div className="row">{first}{nextLesson && <Link className="btn" href={junior ? '/play?track=junior' : '/play?track=python'}>{junior ? 'World map' : 'All lessons'}</Link>}</div>
          {myLessons.length > 0 && <div className="sh-line"><Bar value={lessonsDone / myLessons.length * 100} label="lessons done" /><span className="small"><b>{lessonsDone} of {myLessons.length}</b> lessons done · ★ {lessonStars}</span></div>}
          <div className="xp-rank"><span className="xp-icon" aria-hidden="true">{rank.icon}</span><div><b>{rank.name}</b><span className="small muted">Level {rank.level} · {xp} XP{rank.next ? ` · ${rank.next.xp - xp} XP to ${rank.next.name}` : ' · Top rank!'}</span></div></div>
        </div>
        <div className="sh-crew"><VincArt className="student-vinc" label="Vinc waving" /><div className="crew-row" aria-label="Your crew">{crewFor(h.grade).map(c => <CrewArt key={c.id} id={c.id} className="crew-chip" label={c.name} />)}</div></div>
      </section>
      <Todo title="Today" done="All done. Go play!" items={[
        ...todo.map(a => ({ icon: '📝', title: a.assessment?.title, text: `From your teacher · ${a.assessment?.questions.length} questions · about ${a.assessment?.minutes} min${a.due_at ? ` · due ${when(a.due_at)}` : ''}`, href: `/student/assessments/${a.id}`, act: 'Start' })),
        back && { icon: '✏️', title: `Your teacher left a note on "${back.title}"`, text: 'Change it and send it again.', href: '/studio', act: 'Read', plain: true },
        { icon: '🧠', title: !practice.ready ? 'Daily practice opens soon' : practice.finished ? 'Daily practice: Done for today. Well done!' : leftToday < practice.items.length ? `Daily practice: ${leftToday} question${leftToday === 1 ? '' : 's'} to go` : `Daily practice: ${practice.items.length} quick questions for you`,
          text: practice.ready ? <WeekDots week={practiceWeek(user.id)} /> : `Finish ${practice.levelsToGo} more ${practice.levelsToGo === 1 ? 'level' : 'levels'} to open it.`, ...(practice.ready && !practice.finished ? { href: '/practice', act: leftToday < practice.items.length ? 'Go on' : 'Warm up' } : {}) },
        team && { icon: leagueWeek.icon, title: `VINC League: ${leagueWeek.title}`, text: `${team.icon} ${team.name} · ${myLeague.finished ? `You finished this week's challenge and gave your team ${myLeague.points} points.` : myLeague.points ? `You have ${myLeague.points} points so far. Your team needs the rest too!` : 'A new challenge for the whole class, open until Sunday.'}`, href: '/league', act: myLeague.finished ? 'See my team' : 'Open', quiet: myLeague.finished }
      ]} />
      <section aria-label="Explore"><h2 style={{ marginBottom: 12 }}>Explore</h2><div className="tiles">
        {(h.grade === 4 || h.grade === 5) && nextBridge && <Tile href={`/play/${nextBridge.id}`} icon="🌉" name="Code Bridge" line={bridgeDone ? `${bridgeDone} of ${BRIDGE.length} bridge levels done` : 'From picture blocks to real Python'} pct={bridgeDone / BRIDGE.length * 100} />}
        {!junior && <Tile href={nextAdv ? `/play/${nextAdv.id}` : '/play?track=adventure'} icon="🗺️" name="Adventure" line={nextAdv ? `Next: ${nextAdv.title}` : 'You finished it all. Legend!'} pct={advDone / ADVENTURE.length * 100} />}
        <Tile href="/learn" icon="🧩" name="Think Lab" line={`${puzzlesDone} of ${puzzlesAll} puzzles solved`} pct={puzzlesDone / puzzlesAll * 100} />
        <Tile href={labNext ? `/ai-lab/${labNext.id}` : '/ai-lab/own'} plain={!labNext} icon="🤖" name="AI Lab" line={labNext ? `${lab.length ? 'Next' : 'Start'}: ${labNext.title}` : 'Build your own AI'} small={lab.length ? `${lab.length} of ${LAB_PARTS.length} done` : undefined} pct={lab.length / LAB_PARTS.length * 100} />
        <Tile href="/studio" plain icon="🎨" name="Vinc Studio" line={fresh ? `${fresh} new thing${fresh === 1 ? '' : 's'} from your class to play` : 'Make your own level, story or game'} small={made.length ? `You made ${made.length}${shared ? `, ${shared} shared` : ''}` : undefined} />
      </div></section>
      <section aria-label="My progress" className="stack" style={{ gap: 12 }}><h2>My progress</h2>
        <Tabs label="My progress" tabs={[{ id: 'skills', label: 'Skills' }, ...(certs.length ? [{ id: 'certificates', label: 'Certificates' }] : []), { id: 'results', label: 'Results', count: finished.length }, { id: 'levels', label: 'Game levels', count: done }, ...(fam ? [{ id: 'family', label: 'For my parents' }] : [])]}>
          <section className="card stack" style={{ gap: 18 }}><SkillMeters skills={skillsOfStudent(user.id)} />{ideas.length > 0 && <div className="stack" style={{ gap: 10 }}><h3>Coding ideas</h3><ConceptList list={ideas.slice(0, 6)} tips /></div>}</section>
          {certs.length > 0 && <section className="card"><CertificateProgress list={certs} grade={h.grade} /></section>}
          <section className="card">{finished.length ? <div className="table-wrap"><table className="data"><tbody>{finished.map(a => <tr key={a.id}><td><Link href={`/student/assessments/${a.id}`}>{a.assessment?.title}</Link></td><td className="num">{a.score} / {a.max_score}</td><td className="num"><ScoreBadge value={a.score! / a.max_score! * 100} /></td></tr>)}</tbody></table></div> : <Empty>Your results will show here.</Empty>}</section>
          <section className="card"><Bar value={h.levels.length ? done / h.levels.length * 100 : 0} label="levels done" /><p className="small muted" style={{ margin: '6px 0 12px' }}>{done} of {h.levels.length} levels done · ★ {h.totalStars}{h.grade > 4 ? ' · These Class 3 and 4 levels are extra practice.' : ''}</p>
            <div className="table-wrap"><table className="data"><tbody>{h.levels.map(l => <tr key={l.id}><td className="mono small">{l.id}</td><td>{l.name}{l.debug ? <> <span className="badge plain">Glitch</span></> : null}</td><td className="num"><Stars n={l.stars} /></td></tr>)}</tbody></table></div></section>
          {fam && <section className="card spread"><div><h3>Your family code</h3><p className="small muted">Give this code to your parent. They can sign up as a Parent and follow your progress.</p></div><code className="family-code">{fam}</code></section>}
        </Tabs></section>
    </div>
  );
}

/** One thing to explore: the whole tile opens it. `plain` links load the page fully, so that the browser allows the camera there. */
function Tile({ href, icon, name, line, small, pct, plain }: { href: string; icon: string; name: string; line: string; small?: string; pct?: number; plain?: boolean }) {
  const inner = <><i aria-hidden="true">{icon}</i><b>{name}</b><span>{line}</span>{small && <span className="small muted">{small}</span>}{pct !== undefined && <span className="tile-bar" aria-hidden="true"><span style={{ width: `${Math.round(pct)}%` }} /></span>}</>;
  return plain ? <a className="tile" href={href}>{inner}</a> : <Link className="tile" href={href}>{inner}</Link>;
}
