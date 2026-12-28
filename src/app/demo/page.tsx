import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import Shell from '@/components/Shell';
import VincArt from '@/components/VincArt';
import { getCurrentUser } from '@/lib/auth';
import { q, refreshDemoSchool } from '@/lib/db';
import { DEMO_GRADES, DEMO_PROFILES } from '@/lib/demo';
import { COURSE, certProgressOf, certificatesOf } from '@/lib/certificates';
import { lessonsForGrade } from '@/data/lessons';
import { assessmentsForGrade } from '@/data/assessments';
import { CHAPTERS } from '@/data/play';
import { ROLE_HOME } from '@/lib/types';

export const metadata: Metadata = { title: 'Demo guide' };

const go = (key: string, next?: string) => `/demo/as/${key}${next ? `?next=${encodeURIComponent(next)}` : ''}`;

/** The sales demo home: what each tab shows, and what to point out to a school. */
export default async function DemoHome() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (!user.demo) redirect(ROLE_HOME[user.role]);
  refreshDemoSchool();
  const person = (key: string) => q.get<{ id: number; name: string; school_id: number }>(`SELECT u.id, u.name, u.school_id FROM users u JOIN schools s ON s.id = u.school_id WHERE u.username = ? AND s.demo > 0`, DEMO_PROFILES.find(p => p.key === key)!.username);
  const school = person('school'), teacher = person('teacher'), parent = person('parent');
  if (!school || !teacher) {
    return <Shell user={user}><div className="alert warn">The demo school is not set up on this server. Restart it (the demo is built at start), or check that SALES_DEMO is not set to off.</div></Shell>;
  }
  const helpId = q.get<{ id: number }>('SELECT id FROM sections WHERE teacher_id = ? AND grade = 4 ORDER BY id LIMIT 1', teacher.id)?.id ?? 0;
  const schoolName = q.get<{ name: string }>('SELECT name FROM schools WHERE id = ?', school.school_id)!.name;
  const counts = q.get<{ students: number; sections: number; teachers: number }>(`SELECT
    (SELECT COUNT(*) FROM users WHERE school_id = ? AND role = 'student') AS students,
    (SELECT COUNT(*) FROM sections WHERE school_id = ?) AS sections,
    (SELECT COUNT(*) FROM users WHERE school_id = ? AND role = 'teacher') AS teachers`, school.school_id, school.school_id, school.school_id)!;
  const certs = certificatesOf({ schoolId: school.school_id });
  const kids = DEMO_GRADES.map(g => {
    const p = person(`student-${g}`);
    const prog = p ? certProgressOf(p.id).find(x => x.grade === g) : undefined;
    return { g, name: p?.name ?? '—', prog };
  });
  const sample = kids.slice().reverse().find(k => k.prog?.cert);
  const tryTest = [5, 7, 3].map(g => kids.find(k => k.g === g)).find(k => k?.prog && !k.prog.cert && k.prog.bestScore === null);

  return (
    <Shell user={user}>
      <div className="stack">
        <section className="card demo-hero">
          <div className="stack" style={{ gap: 10 }}>
            <div className="eyebrow">Sales demo · {schoolName}</div>
            <h1>One login. Every view of VINC Code.</h1>
            <p className="muted">Use the tabs at the top to see the portal exactly as a <b>school</b>, a <b>teacher</b>, a <b>student</b> in any class from 3 to 8, or a <b>parent</b> sees it. There is no second login, and nothing you click is saved, so you can show everything freely.</p>
            <div className="row"><a className="btn primary" href={go('school')}>Start with the school view</a><a className="btn" href="/play">Play the games</a></div>
          </div>
          <VincArt className="student-vinc" label="Vinc waving" />
        </section>

        <div className="stats">
          <div className="stat"><span className="label">Demo school</span><span className="value">{counts.students}</span><span className="hint">students in {counts.sections} sections</span></div>
          <div className="stat"><span className="label">Teachers</span><span className="value">{counts.teachers}</span><span className="hint">with their own dashboards</span></div>
          <div className="stat"><span className="label">Curriculum</span><span className="value">6 classes</span><span className="hint">{DEMO_GRADES.reduce((t, g) => t + lessonsForGrade(g).length, 0)} lessons, {DEMO_GRADES.reduce((t, g) => t + assessmentsForGrade(g).length, 0)} assessments</span></div>
          <div className="stat"><span className="label">Certificates</span><span className="value">{certs.earned.length}</span><span className="hint">awarded, {certs.close.length} nearly there</span></div>
        </div>

        <div className="demo-cards">
          <section className="card demo-card">
            <div className="eyebrow">1 · School</div><h2>🏫 {school.name}</h2>
            <p className="small muted">The coordinator&apos;s dashboard for the whole school.</p>
            <ul className="demo-points"><li>The school&apos;s own logo and colours on every page: open <b>Our brand</b> and try their colours live</li><li>Logins for all teachers and classes from one pasted list</li><li>What needs doing now, and how each class is doing</li></ul>
            <a className="btn primary small" href={go('school')}>Open school view</a> <a className="btn small" href={go('school', '/school/brand')}>🖌️ Our brand</a>
          </section>
          <section className="card demo-card">
            <div className="eyebrow">2 · Teacher</div><h2>👩‍🏫 {teacher.name}</h2>
            <p className="small muted">The computer teacher, with one section in every class from 3 to 8.</p>
            <ul className="demo-points"><li>Each student&apos;s lessons, games and scores</li><li>Assign assessments; see results question by question</li><li>Lesson plans for every class</li></ul>
            <a className="btn primary small" href={go('teacher')}>Open teacher view</a>
          </section>
          <section className="card demo-card">
            <div className="eyebrow">3 · Students</div><h2>🎒 A student in each class</h2>
            <p className="small muted">Pick a class. Each student plays their own course and can open the games.</p>
            <div className="demo-classes">{kids.map(k => (
              <a key={k.g} href={go(`student-${k.g}`)} className="demo-class-card">
                <b>Class {k.g}</b><span>{k.name}</span>
                <span className="small muted">{COURSE[k.g].track}</span>
                <span className={'badge ' + (k.prog?.cert ? 'good' : 'plain')}>{k.prog?.cert ? `🏅 ${k.prog.cert.tier}` : `${k.prog?.lessonsDone ?? 0}/${k.prog?.lessonsTotal ?? 12} lessons`}</span>
              </a>
            ))}</div>
          </section>
          <section className="card demo-card">
            <div className="eyebrow">4 · Assessments</div><h2>📝 Class-wise assessment bank</h2>
            <p className="small muted">A checkpoint, an End of Class test and a practice challenge for every class, tagged by skill and level.</p>
            <ul className="demo-points"><li>Teachers browse and assign them</li><li>Students take them and see explanations</li>{tryTest && <li>Try one yourself as {tryTest.name} (Class {tryTest.g}): it is marked at once, nothing is saved</li>}</ul>
            <div className="row"><a className="btn primary small" href={go('teacher', '/assessments')}>Open the bank</a>{tryTest && <a className="btn small" href={go(`student-${tryTest.g}`)}>Take one as a student</a>}</div>
          </section>
          <section className="card demo-card">
            <div className="eyebrow">5 · Certificates</div><h2>🏅 Class certificates</h2>
            <p className="small muted">Earned by finishing every lesson of the class and scoring 60% or more in its End of Class assessment. Printable, with an ID anyone can check online.</p>
            <div className="row"><a className="btn primary small" href={go('school', '/certificates')}>See all certificates</a>{sample?.prog?.cert && <a className="btn small" href={go(`student-${sample.g}`, `/certificates/${sample.prog.cert.code}`)}>Open a sample certificate</a>}</div>
          </section>
          <section className="card demo-card">
            <div className="eyebrow">6 · CBSE CT and AI</div><h2>📘 Built around the CBSE framework</h2>
            <p className="small muted">Thinking puzzles for every Maths chapter, AI modules and projects for Classes 6 to 8, and a class record of hours, skills and teacher notes.</p>
            <ul className="demo-points"><li>Hours taught against the hours CBSE suggests</li><li>Four thinking skills for every student</li><li>Print it, or download it for Excel</li></ul>
            <div className="row"><a className="btn primary small" href={go('teacher', '/cbse')}>Open the CBSE page</a><a className="btn small" href={go('student-6', '/learn')}>Think Lab as a student</a></div>
          </section>
          <section className="card demo-card">
            <div className="eyebrow">7 · Vinc Studio</div><h2>🎨 Students make their own</h2>
            <p className="small muted">Children build levels, stories and games with Vinc and his friends. Classmates can play them once the teacher has said yes.</p>
            <ul className="demo-points"><li>A level must be solved, and a game won, by its maker first</li><li>The teacher reads every word before the class does</li><li>Classmates react and remix; there are no comments</li><li>A game can have an AI: show a thumb, clap or draw to play it. No camera? Use cards</li></ul>
            <div className="row"><a className="btn primary small" href={go('student-5', '/studio')}>Studio as a student</a><a className="btn small" href={go('teacher', '/studio')}>Teacher&apos;s check</a><a className="btn small" href={go('student-5', '/studio/make/game?idea=g-hands')}>A game with an AI</a></div>
          </section>
          <section className="card demo-card">
            <div className="eyebrow">8 · Deeper learning</div><h2>💎 Predict, build, change</h2>
            <p className="small muted">Students say what a program will do before they run it. Later they put mixed-up lines in order and change their own program.</p>
            <ul className="demo-points"><li>Five practice questions a day, with hard ideas coming back more often</li><li>Code Bridge: eight levels from picture blocks to typed Python</li><li>Teachers see which ideas the class finds hard</li></ul>
            <div className="row"><a className="btn primary small" href={go('student-5', '/practice')}>Daily practice</a><a className="btn small" href={go('student-4', '/play?track=bridge')}>Code Bridge</a><a className="btn small" href={go('student-3', '/play/3-L11')}>A level that asks first</a></div>
          </section>
          <section className="card demo-card">
            <div className="eyebrow">9 · Teacher kit</div><h2>🧑‍🏫 Ready for the next period</h2>
            <p className="small muted">A teacher who has never coded can teach with this: every step, every answer, and what to say to a student who is stuck.</p>
            <ul className="demo-points"><li>72 plans of 40 minutes, with a projector view and worksheets</li><li>25 activities that need no computer</li><li>Who is stuck right now, on what, and what to say</li></ul>
            <div className="row"><a className="btn primary small" href={go('teacher', '/teach')}>Teacher kit</a><a className="btn small" href={go('teacher', '/teach/show/4-L4')}>Projector mode</a><a className="btn small" href={go('teacher', `/classes/${helpId}/help`)}>Who needs help</a></div>
          </section>
          <section className="card demo-card">
            <div className="eyebrow">10 · AI Lab</div><h2>🤖 Train Vinc yourself</h2>
            <p className="small muted">Students train a real, small AI in the browser, see it fail for some people, and repair it with better data.</p>
            <ul className="demo-points"><li>Ten missions of about 15 minutes, for Classes 3 to 8</li><li>A free lab with drawings, camera or sounds (a camera is never needed), where students keep the AI they made</li><li>Photos and sounds never leave the computer</li><li>Teachers see the results of each class, parents those of their child</li></ul>
            <div className="row"><a className="btn primary small" href={go('student-6', '/ai-lab/gate')}>The unfair school gate</a><a className="btn small" href={go('student-6', '/ai-lab/own')}>My own AI</a><a className="btn small" href={go('teacher', '/ai-lab')}>Teacher’s view</a></div>
          </section>
          <section className="card demo-card">
            <div className="eyebrow">11 · VINC League</div><h2>🏆 A new challenge every Monday</h2>
            <p className="small muted">Each class is a team. The score is the average of the class, so every student counts and trying again always pays.</p>
            <ul className="demo-points"><li>Five questions and three boards a week, for each class level</li><li>Medals for reaching a score, so every team can win gold</li><li>Schools choose if they play against others; no child is ever named</li></ul>
            <div className="row"><a className="btn primary small" href={go('student-5', '/league/play')}>Play this week</a><a className="btn small" href={go('student-6', '/league')}>Team page</a><a className="btn small" href={go('teacher', '/league')}>Teacher’s view</a><a className="btn small" href={go('school', '/league')}>School’s view</a></div>
          </section>
          <section className="card demo-card">
            <div className="eyebrow">Also · Parent</div><h2>👪 {parent?.name ?? 'Parent'}</h2>
            <p className="small muted">A parent following two children (Classes 5 and 8): progress, results and certificates.</p>
            <a className="btn primary small" href={go('parent')}>Open parent view</a>
          </section>
        </div>

        <section className="card">
          <div className="card-head"><h2>The curriculum, class by class</h2><span className="small muted">Every class is in the demo</span></div>
          <div className="table-wrap"><table className="data demo-table">
            <thead><tr><th>Class</th><th>Course</th><th>How they learn</th><th className="num">Lessons</th><th>Assessments</th><th /></tr></thead>
            <tbody>{DEMO_GRADES.map(g => (
              <tr key={g}><td><b>Class {g}</b></td><td>{COURSE[g].title}</td>
                <td className="small">{g <= 4 ? `Junior game: ${CHAPTERS.filter(c => c.track === 'junior' && c.levels[0]?.startsWith(`${g}-`)).map(c => c.title).join(' and ')}` : `Python Quest: ${CHAPTERS.find(c => c.grade === g)?.title ?? 'typed Python'}`}</td>
                <td className="num">{lessonsForGrade(g).length}</td>
                <td className="small">{assessmentsForGrade(g).map(a => a.kind).join(' · ')}</td>
                <td className="num"><a className="btn small" href={go(`student-${g}`)}>View as student</a></td></tr>
            ))}</tbody>
          </table></div>
        </section>
        <p className="small muted">This shared login is read-only: forms show a short notice instead of saving, and the password cannot be changed. The demo school rebuilds itself every week, so dates always look current.</p>
      </div>
    </Shell>
  );
}
