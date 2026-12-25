import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Mission from '@/components/ailab/Mission';
import OwnLab from '@/components/ailab/OwnLab';
import CrewArt from '@/components/CrewArt';
import TimeBeat from '@/components/learn/TimeBeat';
import { learner } from '@/lib/learn-access';
import { missionById, missionKey, MISSIONS, OWN } from '@/data/ailab';
import Listen from '@/components/ailab/Listen';
import { FRIEND, ownLine, storyLine } from '@/lib/ailab/voice';

type P = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { id } = await params; return { title: id === 'own' ? OWN.title : missionById(id)?.title ?? 'AI Lab' }; }

export default async function MissionPage({ params }: P) {
  const { id } = await params, m = missionById(id), { user, save, results } = await learner();
  if (!m && id !== OWN.id) notFound();
  const done = !!results.get(missionKey(id))?.solved_at;
  const line = m ? storyLine(m) : ownLine;
  return (
    <div className="stack al-page">
      {save && <TimeBeat strand="ai" />}
      <div><Link href="/ai-lab" className="small">← AI Lab</Link><div className="eyebrow" style={{ marginTop: 8 }}>{m ? `Mission ${m.n} of ${MISSIONS.length}` : 'Free lab'}</div><div className="row"><h1>{m ? `${m.icon} ${m.title}` : `${OWN.icon} ${OWN.title}`}</h1>{done && <span className="badge good">★ Done</span>}</div></div>
      <section className="al-story"><CrewArt id={FRIEND[id] ?? 'vinc'} /><div><p>{line.text}</p><Listen line={line} /></div></section>
      {m ? <Mission key={id} id={id} done={done} save={save} /> : <OwnLab done={done} save={save} owner={user.id} maker={user.role === 'student'} />}
    </div>);
}
