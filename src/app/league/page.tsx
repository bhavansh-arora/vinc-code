import '@/app/cbse.css';
import '@/app/league.css';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import ActionForm from '@/components/ActionForm';
import Shell from '@/components/Shell';
import { LeagueTable, SeasonStrip, TeamMeter } from '@/components/league/LeagueParts';
import { Bar } from '@/components/ui';
import { requireRole } from '@/lib/auth';
import { getSection, sectionsOfTeacher } from '@/lib/data';
import { classLabel, type User } from '@/lib/types';
import { hasJoined, myPoints, myWeek, openTable, rankAt, schoolsJoined, schoolTable, shortTable, teamOf, teamPeople, type Team } from '@/lib/league/league';
import { BEST_WEEKS, daysLeft, firstName, LEAGUE_XP, MIN_TEAM, seasonName, seasonOf, TEAM_FIRST, TEAM_LAST, themeOf, weekInSeason, weekOf } from '@/lib/league/rules';
import { q } from '@/lib/db';
import { joinLeagueAction, nameTeamAction } from './actions';

export const metadata: Metadata = { title: 'VINC League' };
type SP = { searchParams: Promise<{ class?: string; grade?: string; season?: string }> };
const all = (rows: Team[]) => rows.map((team, i) => ({ rank: rankAt(rows, i), team, gap: false }));

export default async function LeaguePage({ searchParams }: SP) {
  const user = await requireRole('student', 'teacher', 'school', 'admin', 'sales'), sp = await searchParams;
  if (user.role === 'sales') redirect('/demo/as/student-6?next=/league');
  const week = weekOf(), cur = seasonOf(week), season = sp.season === String(cur - 1) ? cur - 1 : cur, sn = seasonName(season), theme = themeOf(week), left = daysLeft(week), now = weekInSeason(week);
  const head = (
    <section className="lg-hero"><div className="stack" style={{ gap: 8 }}><div className="eyebrow">VINC League · {sn.icon} {sn.name} · Week {now} of 8</div><h1>{theme.icon} {theme.title}</h1><p>{theme.line}</p>
      <p className="small"><b>{left === 1 ? 'Last day today.' : `${left} days left, until Sunday night.`}</b> A new challenge comes every Monday.</p></div></section>);
  const how = (
    <details className="card more"><summary><b>How the League works</b></summary><ul className="lg-how">
      <li><b>One challenge a week</b> for each class level: five questions and three boards. All schools get the same one, and no lesson has to be finished first.</li>
      <li><b>The team score is an average</b>, from 0 to 100, so big and small classes are equal. One in ten students may be away without costing the team anything.</li>
      <li><b>Trying again pays.</b> A student who finishes earns 70 points or more, even with many tries. If everyone finishes, that is a gold week.</li>
      <li><b>Medals are for reaching a score</b>, not for beating others. Every team can win gold.</li>
      <li><b>The best {BEST_WEEKS} of 8 weeks count</b>, so a holiday or an exam week does no harm.</li>
      <li><b>A student’s own points are private.</b> Only the student and the class teacher see them. Tables show teams, never children.</li></ul></details>);
  const seasons = <div className="row grade-tabs" aria-label="Season">{[cur, cur - 1].map(s => <Link key={s} scroll={false} href={`/league?${new URLSearchParams({ ...(sp.class ? { class: sp.class } : {}), ...(sp.grade ? { grade: sp.grade } : {}), ...(s !== cur ? { season: String(s) } : {}) })}`} aria-current={s === season ? 'page' : undefined}>{s === cur ? 'This season' : 'Last season'}</Link>)}</div>;
  if (user.role === 'student') return <Student user={user} season={season} cur={cur} head={head} how={how} seasons={seasons} now={now} />;

  const joined = user.schoolId ? hasJoined(user.schoolId) : false, mine = user.role === 'teacher' ? sectionsOfTeacher(user.id) : [], me = mine.find(s => String(s.id) === sp.class) ?? mine[0];
  const asked = Number(sp.grade), grade = [3, 4, 5, 6, 7, 8].includes(asked) ? asked : me?.grade ?? 3, team = me ? teamOf(me.id, season) : null, people = me ? teamPeople(me.id) : [];
  const open = user.role === 'admin' || joined ? openTable(grade, season, user.schoolId ?? null, me?.id) : [], name = me ? q.get<{ first: number; last: number }>('SELECT first, last FROM league_teams WHERE section_id = ?', me.id) : null, [f, l] = name ? [name.first, name.last] : me ? firstName(me.id) : [0, 0];
  const table = (
    <section className="card stack" style={{ gap: 12 }} id="open"><div className="spread"><h2>All schools, Class {grade}</h2>{user.role === 'admin' && <span className="small muted">{schoolsJoined()} {schoolsJoined() === 1 ? 'school plays' : 'schools play'}</span>}</div>
      <div className="row grade-tabs" aria-label="Class level">{[3, 4, 5, 6, 7, 8].map(g => <Link key={g} scroll={false} href={`/league?${new URLSearchParams({ ...(sp.class ? { class: sp.class } : {}), grade: String(g), ...(season !== cur ? { season: String(season) } : {}) })}#open`} aria-current={g === grade ? 'page' : undefined}>Class {g}</Link>)}</div>
      {user.role === 'admin' || joined ? <><LeagueTable rows={all(open).slice(0, 60)} me={me?.id ?? null} open caption={`Teams of Class ${grade} in all schools`} />{open.some(t => t.example) && <p className="small muted">“Example School” teams are invented for this demo.</p>}</>
        : <p className="muted">Your school does not play against other schools yet. {user.role === 'teacher' ? 'Your school admin can switch this on, on this page.' : 'You can switch this on above.'}</p>}</section>);
  return (
    <Shell user={user}><div className="stack">{head}
      {user.role === 'school' && <section className="card stack" style={{ gap: 12 }}><div className="spread"><h2>Play against other schools</h2><span className={'badge ' + (joined ? 'good' : 'plain')}>{joined ? 'On' : 'Off'}</span></div>
        <p>Other schools then see your school’s name and city, and each team’s name and score. <b>They never see a student’s name or points.</b> Classes with fewer than {MIN_TEAM} students are not shown to anyone else.</p>
        <ActionForm action={joinLeagueAction} submit={joined ? 'Leave the table' : 'Join the League'} buttonClass={joined ? 'btn' : 'btn primary'}><input type="hidden" name="join" value={joined ? '0' : '1'} /></ActionForm></section>}
      {mine.length > 1 && <div className="row grade-tabs" aria-label="My classes">{mine.map(s => <Link key={s.id} href={`/league?class=${s.id}`} aria-current={s.id === me?.id ? 'page' : undefined}>{classLabel(s)}</Link>)}</div>}
      {user.role === 'teacher' && !me && <div className="alert info">You have no class yet. Your school admin can give you one.</div>}
      {me && team && <><section className="card stack" style={{ gap: 14 }}><div className="spread"><h2><span aria-hidden="true">{team.icon}</span> {team.name} <span className="small muted">{classLabel(me)}</span></h2>{seasons}</div>{season === cur && <TeamMeter team={team} now={now} />}<SeasonStrip weeks={team.weeks} now={season === cur ? now : null} label="Scores of this season" /><p className="small muted">Season total: <b>{team.total}</b> points from the best {BEST_WEEKS} weeks.</p>
          <details className="more"><summary>Change the team name</summary><div style={{ paddingTop: 10 }}><ActionForm key={me.id} action={nameTeamAction} submit="Save the name"><input type="hidden" name="sectionId" value={me.id} /><div className="row"><label className="field">First word<select className="input" name="first" defaultValue={f}>{TEAM_FIRST.map((x, i) => <option key={x} value={i}>{x}</option>)}</select></label><label className="field">Second word<select className="input" name="last" defaultValue={l}>{TEAM_LAST.map(([x, icon], i) => <option key={x} value={i}>{icon} {x}</option>)}</select></label></div></ActionForm></div></details></section>
        <section className="card stack" style={{ gap: 10 }}><div className="spread"><h2>Who has played this week</h2><span className="small muted">Only you see this list</span></div>
          {people.length ? <div className="table-wrap"><table className="data"><thead><tr><th>Student</th><th>Parts done</th><th className="num">Points</th></tr></thead><tbody>{people.map(p => <tr key={p.id}><td>{p.name}</td><td>{p.finished ? <span className="badge good">Finished</span> : p.done || p.points ? <div style={{ minWidth: 120 }}><Bar value={p.done / 8 * 100} label="parts done" /><span className="small muted">{p.done} of 8</span></div> : <span className="badge plain">Not yet</span>}</td><td className="num">{p.points || ''}</td></tr>)}</tbody></table></div> : <p className="muted">No students in this class yet.</p>}
          <p className="small muted">Give 20 minutes of one lesson to the challenge, and nobody is left out for want of a computer at home. Please do not read points out loud.</p></section></>}
      {user.schoolId && <section className="card stack" style={{ gap: 12 }}><div className="spread"><h2>Our school</h2>{!me && seasons}</div><LeagueTable rows={all(schoolTable(user.schoolId, season, me?.id))} me={me?.id ?? null} open={false} caption="Teams of our school" /></section>}
      {table}{how}</div></Shell>);
}

function Student({ user, season, cur, head, how, seasons, now }: { user: User; season: number; cur: number; head: React.ReactNode; how: React.ReactNode; seasons: React.ReactNode; now: number }) {
  const sec = user.sectionId ? getSection(user.sectionId) : null, team = sec ? teamOf(sec.id, season) : null;
  if (!sec || !team) return <Shell user={user}><div className="stack">{head}<div className="alert info">You need a class to play in the League. Ask your teacher to add you to one.</div>{how}</div></Shell>;
  const mine = myWeek(user.id, sec.grade), done = mine.marks.filter(m => m.done).length, started = mine.marks.some(m => m.t > 0), joined = hasJoined(sec.school_id), school = schoolTable(sec.school_id, season, sec.id), open = joined ? openTable(sec.grade, season, sec.school_id, sec.id) : [];
  const ahead = (rows: Team[]) => { const i = rows.findIndex(t => t.id === sec.id), up = i > 0 ? rows.slice(0, i).reverse().find(t => t.total > rows[i].total) : null; if (i < 0 || rows.length < 2) return null; if (!rows[0].total) return 'Nobody has points yet. Be the first!'; const gap = up ? up.total - rows[i].total : 0;
    return up ? `${gap} ${gap === 1 ? 'point' : 'points'} to ${up.name}.` : rows[1].total === rows[0].total ? 'Your team shares first place!' : 'Your team is at the top!'; };
  return (
    <Shell user={user}><div className="stack">{head}
      <div className="lg-two">
        <section className="card stack" style={{ gap: 12 }}><div className="spread"><h2>My challenge</h2><span className="small muted">Only you and your teacher see this</span></div>
          <div className="lg-parts" role="img" aria-label={`${done} of 8 parts done`}>{mine.marks.map((m, i) => <span key={i} className={m.done ? 'ok' : m.t ? 'some' : ''}>{m.done ? '✓' : i < 5 ? i + 1 : '🤖'}</span>)}</div>
          <p>{mine.finished ? <><b>Finished!</b> You gave your team <b>{mine.points} points</b>.</> : started ? <>You have <b>{mine.points} points</b> so far. {8 - done} {8 - done === 1 ? 'part is' : 'parts are'} still open.</> : <>Five questions and three boards. Finish them all for <b>+{LEAGUE_XP} XP</b>.</>}</p>
          <div className="row"><Link className="btn primary" href="/league/play">{mine.finished ? 'Look at it again' : started ? '▶ Go on' : '▶ Play this week’s challenge'}</Link></div>
          <details className="more"><summary>My weeks this season</summary><div style={{ paddingTop: 8 }}><SeasonStrip weeks={myPoints(user.id, cur)} now={now} label="My points this season" /></div></details></section>
        <section className="card stack" style={{ gap: 12 }}><div className="spread"><h2><span aria-hidden="true">{team.icon}</span> {team.name}</h2><span className="small muted">{team.cls}</span></div>
          <TeamMeter team={season === cur ? team : teamOf(sec.id, cur)!} now={now} /></section>
      </div>
      <section className="card stack" style={{ gap: 12 }}><div className="spread"><h2>{seasonName(season).icon} {seasonName(season).name}</h2>{seasons}</div><SeasonStrip weeks={team.weeks} now={season === cur ? now : null} label="Our scores of this season" /><p className="small muted">The best {BEST_WEEKS} weeks count: <b>{team.total}</b> points.</p></section>
      {joined && <section className="card stack" style={{ gap: 12 }}><div className="spread"><h2>All schools, Class {sec.grade}</h2><b className="small">{ahead(open)}</b></div><LeagueTable rows={shortTable(open, sec.id)} me={sec.id} open caption={`Teams of Class ${sec.grade} in all schools`} />{open.some(t => t.example) && <p className="small muted">“Example School” teams are invented for this demo.</p>}</section>}
      <section className="card stack" style={{ gap: 12 }}><div className="spread"><h2>Our school</h2><b className="small">{ahead(school)}</b></div><LeagueTable rows={shortTable(school, sec.id)} me={sec.id} open={false} caption="Teams of our school" /></section>
      {how}</div></Shell>);
}
