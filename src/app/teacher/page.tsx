import Link from 'next/link';
import type { Metadata } from 'next';
import AddPeople from '@/components/people/AddPeople';
import SchoolHours from '@/components/learn/SchoolHours';
import { Bar, Empty, Fold, ScoreBadge, Todo } from '@/components/ui';
import { requireRole } from '@/lib/auth';
import { teacherSections, toMark } from '@/lib/dash';
import { stuckCount } from '@/lib/stuck';
import { waitingIn } from '@/lib/studio-db';
import { classLabel } from '@/lib/types';

export const metadata: Metadata = { title: 'My classes' };

export default async function TeacherHome({ searchParams }: { searchParams: Promise<{ pw?: string }> }) {
  const user = await requireRole('teacher'), { pw } = await searchParams;
  const sections = teacherSections(user.id).map(s => ({ ...s, stuck: stuckCount(s.id), mark: toMark(s.id) })), waiting = waitingIn(sections.map(s => s.id)).length;
  const short = (s: { grade: number; name: string }) => classLabel(s).replace('Class ', '');
  return (
    <div className="stack">
      {pw && <div className="alert ok">Your password has been changed.</div>}
      <div className="page-head"><div><h1>Hello, {user.name.split(' ')[0]}!</h1><p className="muted">{sections.length ? 'What needs you now, and your classes.' : 'Welcome to VINC Code.'}</p></div>{sections.length > 0 && <Link className="btn primary" href="/teach">🧑‍🏫 Plan my next lesson</Link>}</div>
      {sections.length > 0 && <Todo title="Needs you now" done="Nothing is waiting. Enjoy your class!" items={[
        ...sections.filter(s => !s.students).map(s => ({ icon: '🎒', title: `${classLabel(s)} has no students yet`, text: 'Paste their names: one click makes all login cards.', href: `/classes/${s.id}#add`, act: 'Add students' })),
        waiting > 0 && { icon: '🎨', title: `${waiting} student creation${waiting === 1 ? '' : 's'} to check`, text: 'Classmates can play them once you say yes.', href: '/studio', act: 'Check', plain: true },
        ...sections.filter(s => s.stuck).map(s => ({ icon: '🙋', title: `${s.stuck} student${s.stuck === 1 ? '' : 's'} stuck in ${classLabel(s)}`, text: 'See where, and what to say.', href: `/classes/${s.id}/help`, act: 'Help' })),
        ...sections.filter(s => s.mark).map(s => ({ icon: '📋', title: `${s.mark} project${s.mark === 1 ? '' : 's'} to mark in ${classLabel(s)}`, href: `/classes/${s.id}/cbse`, act: 'Mark' }))
      ]} />}
      {sections.length ? (
        <div className="grid-2 ccards">{sections.map(s => (
          <section key={s.id} className="card"><div className="spread"><h2>{classLabel(s)}</h2><ScoreBadge value={s.avg_score} /></div>
            <p className="small muted">{s.students} student{s.students === 1 ? '' : 's'}</p>
            <div><span className="small">Lessons done</span><Bar value={s.lessonPct} label={`lessons done in ${classLabel(s)}`} /></div>
            <div className="row"><Link className="btn small primary" href={`/classes/${s.id}`}>Open class</Link><Link className="btn small" href={`/classes/${s.id}#add`}>+ Students</Link><Link className="btn small" href={`/classes/${s.id}#assessments`}>+ Assessment</Link></div>
          </section>))}</div>
      ) : <Empty>You have no classes yet. Ask your school to give you your classes. It takes them one click.</Empty>}
      {sections.length > 1 && <Fold title="+ Add students to several classes at once"><AddPeople kind="student" sections={sections.map(s => ({ id: s.id, grade: s.grade, name: s.name, teacher: null }))} /></Fold>}
      {sections.length > 0 && <Fold title={`CBSE CT and AI hours: ${sections.map(short).join(', ')}`}><SchoolHours sections={sections} /><p className="small"><Link href="/cbse">Curriculum map, lesson plans and answers</Link></p></Fold>}
    </div>
  );
}
