import Link from 'next/link';
import { notFound } from 'next/navigation';
import QuestionView from '@/components/QuestionView';
import { ScoreBadge } from '@/components/ui';
import { isReadOnly, requireRole } from '@/lib/auth';
import { q } from '@/lib/db';
import { assessmentById, grade } from '@/data/assessments';
import { submitAttemptAction } from '../../actions';

export default async function TakeAssessment({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ try?: string; retake?: string }> }) {
  const sp = await searchParams;
  const user = await requireRole('student');
  const g = q.get<{ id: number; assessment_id: string; section_id: number }>(`SELECT id, assessment_id, section_id FROM assignments WHERE id = ?`, Number((await params).id));
  if (!g || g.section_id !== user.sectionId) notFound();
  const a = assessmentById(g.assessment_id);
  if (!a) notFound();
  let attempt = q.get<{ answers: string; score: number; max_score: number }>(`SELECT answers, score, max_score FROM attempts WHERE assignment_id = ? AND student_id = ?`, g.id, user.id);
  const demo = isReadOnly(user);
  let tried = false;
  if (demo && sp.try) {
    // Sales demo: the answers just given, marked here and never saved.
    try {
      const raw = JSON.parse(sp.try) as Record<string, unknown>;
      const answers: Record<string, string> = {};
      for (const qn of a.questions) answers[qn.id] = String(raw[qn.id] ?? '').slice(0, 20);
      const r = grade(a, answers);
      attempt = { answers: JSON.stringify(answers), score: r.score, max_score: r.max };
      tried = true;
    } catch { /* ignore a broken link */ }
  } else if (demo && sp.retake) attempt = undefined;

  if (attempt) {
    const answers = JSON.parse(attempt.answers) as Record<string, string>;
    const p = attempt.score / attempt.max_score * 100;
    return (
      <div className="stack">
        <div><Link href="/student" className="small">← My dashboard</Link>
          <div className="eyebrow" style={{ marginTop: 8 }}>Your result</div><h1>{a.title}</h1></div>
        {demo && <div className="alert info">{tried ? 'Demo: these answers were marked straight away and not saved.' : 'Demo: this is the student\u2019s saved result.'} <Link href={`/student/assessments/${g.id}?retake=1`}>Try this assessment yourself</Link></div>}
        <div className="card spread"><div><h2>You scored {attempt.score} out of {attempt.max_score}</h2>
          <p className="muted">{p >= 75 ? 'Brilliant work! Vinc is doing a happy dance.' : p >= 50 ? 'Good effort! Read the explanations below to learn the rest.' : 'Keep going! Read each explanation, then try the game levels again.'}</p></div><ScoreBadge value={p} /></div>
        {a.questions.map((qn, i) => <QuestionView key={qn.id} q={qn} n={i + 1} mode={{ kind: 'review', given: answers[qn.id] ?? '' }} />)}
      </div>
    );
  }
  return (
    <form action={submitAttemptAction} className="stack">
      <input type="hidden" name="assignmentId" value={g.id} />
      <div><Link href="/student" className="small">← My dashboard</Link>
        <div className="eyebrow" style={{ marginTop: 8 }}>Class {a.grade} · {a.questions.length} questions · about {a.minutes} minutes</div>
        <h1>{a.title}</h1><p className="muted">Answer every question, then press Submit. You can only submit once, so check your answers first.</p></div>
      {demo && <div className="alert info">Demo: answer as a student would. Your answers are marked straight away and nothing is saved.</div>}
      {a.questions.map((qn, i) => <QuestionView key={qn.id} q={qn} n={i + 1} mode={{ kind: 'take' }} />)}
      <div><button className="btn primary">Submit my answers</button></div>
    </form>
  );
}
