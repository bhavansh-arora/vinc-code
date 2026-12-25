import Link from 'next/link';
import type { Metadata } from 'next';
import VincArt from '@/components/VincArt';
import { Bar, Empty, ScoreBadge, Stars, when } from '@/components/ui';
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

export const metadata: Metadata = { title: 'My dashboard' };

export default async function StudentHome() {
  const user = await requireRole('student');
  const h = studentHome(user);
  const fam = q.get<{ family_code: string | null }>('SELECT family_code FROM users WHERE id = ?', user.id)?.family_code;
  const done = h.levels.filter(l => l.stars > 0).length;
  const todo = h.assignments.filter(a => a.score === null);
  const finished = h.assignments.filter(a => a.score !== null);
  const next = h.levels.find(l => l.stars === 0);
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
  return (
    <div className="stack">
      <section className="card" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', gap: 20, alignItems: 'center' }}>
        <div className="stack" style={{ gap: 10 }}>
          <div className="eyebrow">Class {h.grade}{h.section ? ` · Section ${h.section.name}` : ''}</div>
          <h1>Hi {user.name.split(' ')[0]}! Ready to code?</h1>
          <p className="muted">{next ? <>Your next level is <b>{next.id}: {next.name}</b>.</> : 'You finished every level for your class. Amazing!'} {todo.length ? `You have ${todo.length} assessment${todo.length === 1 ? '' : 's'} to do.` : ''}</p>
          <div className="row">{myLessons.length > 0 && nextLesson && <Link className="btn primary" href={lessonHref(nextLesson.id)}>▶ {junior ? 'Play' : 'Lesson'} {nextLesson.n}: {nextLesson.title}</Link>}<Link className={myLessons.length && nextLesson ? 'btn' : 'btn primary'} href="/play">{junior ? 'World map' : 'Play Adventure'}</Link>{todo[0] && <Link className="btn" href={`/student/assessments/${todo[0].id}`}>Start assessment</Link>}</div>
        </div>
        <VincArt className="student-vinc" label="Vinc waving" />
      </section>
      {myLessons.length > 0 && (
        <section className="card stack" style={{ gap: 14 }}>
          <div className="spread">
            <div><div className="eyebrow">{junior ? 'Junior game' : 'Python Quest'} · Class {h.grade}</div><h2>{lessonsDone} of {myLessons.length} lessons done</h2>
              <p className="small muted">{nextLesson ? `Next up: Lesson ${nextLesson.n}, ${nextLesson.title}.` : 'You finished every lesson for your class. Amazing!'}</p></div>
            <div style={{ minWidth: 220, display: 'grid', gap: 8 }}><Bar value={lessonsDone / myLessons.length * 100} /><Link className="btn small" href={junior ? '/play?track=junior' : '/play?track=python'}>{junior ? 'Open the world map' : 'Open Python Quest'}</Link></div>
          </div>
          <div className="xp-strip">
            <div className="xp-rank"><span className="xp-icon" aria-hidden="true">{rank.icon}</span><div><b>{rank.name}</b><span className="small muted">Level {rank.level} · {xp} XP · ★ {lessonStars} lesson stars</span></div></div>
            <div className="xp-next"><Bar value={rank.progress * 100} /><span className="small muted">{rank.next ? `${rank.next.xp - xp} XP to ${rank.next.name}` : 'Top rank!'}</span></div>
            <div className="crew-row" aria-label="Your crew">{crewFor(h.grade).map(c => <CrewArt key={c.id} id={c.id} className="crew-chip" label={c.name} />)}</div>
          </div>
        </section>
      )}
      {team && (
        <section className="card play-callout">
          <div><div className="eyebrow">VINC League · {team.icon} {team.name}</div><h2>{leagueWeek.icon} {leagueWeek.title}</h2>
            <p className="small muted">{myLeague.finished ? `You finished this week's challenge and gave your team ${myLeague.points} points.` : myLeague.points ? `You have ${myLeague.points} points so far. Your team needs the rest too!` : 'A new challenge for the whole class, open until Sunday.'}</p></div>
          <Link className="btn small primary" href="/league">{myLeague.finished ? 'See my team' : 'Open the League'}</Link>
        </section>
      )}
      <section className="card stack" style={{ gap: 14 }}>
        <div className="spread">
          <div><div className="eyebrow">Daily practice</div><h2>{!practice.ready ? 'Practice opens soon' : practice.finished ? 'Done for today. Well done!' : leftToday < practice.items.length ? `${leftToday} question${leftToday === 1 ? '' : 's'} to go` : `${practice.items.length} quick questions for you`}</h2>
            <p className="small muted">{practice.ready ? 'Questions from levels you have solved. Ideas that were hard come back more often.' : `Finish ${practice.levelsToGo} more ${practice.levelsToGo === 1 ? 'level' : 'levels'} to open it.`}</p></div>
          <div style={{ display: 'grid', gap: 10, justifyItems: 'center' }}><WeekDots week={practiceWeek(user.id)} />{practice.ready && !practice.finished && <Link className="btn small primary" href="/practice">🧠 {leftToday < practice.items.length ? 'Go on' : 'Warm up'}</Link>}</div>
        </div>
        {ideas.length > 0 && <ConceptList list={ideas.slice(0, 6)} tips />}
      </section>
      <section className="card stack" style={{ gap: 14 }}>
        <div className="spread"><div><div className="eyebrow">Think Lab</div><h2>{puzzlesDone} of {puzzlesAll} thinking puzzles solved</h2><p className="small muted">Puzzles for every chapter of your Maths book{h.grade >= 6 ? ', AI labs and projects' : ''}.</p></div>
          <div style={{ minWidth: 220, display: 'grid', gap: 8 }}><Bar value={puzzlesDone / puzzlesAll * 100} label="puzzles solved" /><Link className="btn small primary" href="/learn">Open the Think Lab</Link></div></div>
        <SkillMeters skills={skillsOfStudent(user.id)} />
      </section>
      <section className="card play-callout">
        <div><div className="eyebrow">AI Lab</div><h2>{labNext ? `${lab.length ? 'Next' : 'Start'}: ${labNext.title}` : 'Build your own AI'}</h2>
          <p className="small muted">{lab.length ? `${lab.length} of ${LAB_PARTS.length} done. ` : ''}{labNext ? labNext.hook : 'Your idea, your examples: photos, drawings or sounds.'}</p></div>
        {/* A plain link to the free lab: the browser allows the camera only when that page is loaded. */}
        <div className="row">{labNext && <Link className="btn small primary" href={`/ai-lab/${labNext.id}`}>Train Vinc</Link>}<a className={'btn small' + (labNext ? '' : ' primary')} href="/ai-lab/own">My own AI</a></div>
      </section>
      <section className="card play-callout">
        <div><div className="eyebrow">Vinc Studio</div><h2>{fresh ? `${fresh} new thing${fresh === 1 ? '' : 's'} from your class to play` : 'Make your own level, story or game'}</h2>
          <p className="small muted">{back ? `Your teacher left a note on "${back.title}".` : made.length ? `You made ${made.length} so far${shared ? `, and ${shared} ${shared === 1 ? 'is' : 'are'} shared with your class` : ''}.` : 'Your classmates can play it once your teacher says yes.'}</p></div>
        <Link className="btn small primary" href="/studio">Open the Studio</Link>
      </section>
      {certs.length > 0 && (
        <section className="card stack" style={{ gap: 12 }}>
          <div className="card-head"><h2>My certificates</h2><span className="small muted">Finish your class to earn one</span></div>
          <CertificateProgress list={certs} grade={h.grade} />
        </section>
      )}
      {(h.grade === 4 || h.grade === 5) && nextBridge && (
        <section className="card play-callout">
          <div><div className="eyebrow">Code Bridge</div><h2>{bridgeDone ? `${bridgeDone} of ${BRIDGE.length} bridge levels done` : 'Ready for real code?'}</h2>
            <p className="small muted">{BRIDGE.length} short levels take you from picture blocks to typing Python.</p></div>
          <Link className="btn small primary" href={`/play/${nextBridge.id}`}>🌉 {bridgeDone ? 'Go on' : 'Cross the bridge'}</Link>
        </section>
      )}
      {!junior && (
        <section className="card play-callout">
          <div><div className="eyebrow">Adventure game</div><h2>{advDone} of {ADVENTURE.length} Adventure levels done</h2>
            <p className="small muted">{nextAdv ? `Next up: ${nextAdv.title}.` : 'You finished the whole Adventure. Legend!'}</p></div>
          <div style={{ minWidth: 220, display: 'grid', gap: 8 }}><Bar value={advDone / ADVENTURE.length * 100} /><Link className="btn small primary" href={nextAdv ? `/play/${nextAdv.id}` : '/play?track=adventure'}>▶ Play Adventure</Link></div>
        </section>
      )}
      <div className="grid-2">
        <section className="card">
          <div className="card-head"><h2>My game progress</h2><span className="stars">★ {h.totalStars}</span></div>
          <Bar value={h.levels.length ? done / h.levels.length * 100 : 0} label="levels done" />
          <p className="small muted" style={{ margin: '6px 0 12px' }}>{done} of {h.levels.length} levels done{h.grade > 4 ? '. These Class 3 and 4 levels are extra practice; your class learns with Python lessons.' : '.'}</p>
          <div className="table-wrap"><table className="data">
            <tbody>{h.levels.map(l => <tr key={l.id}><td className="mono small">{l.id}</td><td>{l.name}{l.debug ? <> <span className="badge plain">Glitch</span></> : null}</td><td className="num"><Stars n={l.stars} /></td></tr>)}</tbody>
          </table></div>
        </section>
        <section className="card stack" style={{ gap: 16, alignContent: 'start' }}>
          <div>
            <h2 style={{ marginBottom: 10 }}>To do</h2>
            {todo.length ? <div className="stack" style={{ gap: 10 }}>{todo.map(a => (
              <div key={a.id} className="spread" style={{ padding: 12, border: '1.5px solid var(--line)', borderRadius: 12 }}>
                <div><b>{a.assessment?.title}</b><br /><span className="small muted">{a.assessment?.questions.length} questions · about {a.assessment?.minutes} min{a.due_at ? ` · due ${when(a.due_at)}` : ''}</span></div>
                <Link className="btn primary small" href={`/student/assessments/${a.id}`}>Start</Link>
              </div>))}</div> : <Empty>Nothing to do right now. Go play!</Empty>}
          </div>
          <div>
            <h2 style={{ marginBottom: 10 }}>Finished</h2>
            {finished.length ? <div className="table-wrap"><table className="data"><tbody>{finished.map(a => (
              <tr key={a.id}><td><Link href={`/student/assessments/${a.id}`}>{a.assessment?.title}</Link></td><td className="num">{a.score} / {a.max_score}</td><td className="num"><ScoreBadge value={a.score! / a.max_score! * 100} /></td></tr>
            ))}</tbody></table></div> : <p className="small muted">Your results will show here.</p>}
          </div>
        </section>
      </div>
      {fam && (
        <section className="card spread">
          <div><h2>Your family code</h2><p className="small muted">Give this code to your parent. They can sign up as a Parent and follow your progress.</p></div>
          <code className="family-code">{fam}</code>
        </section>
      )}
    </div>
  );
}
