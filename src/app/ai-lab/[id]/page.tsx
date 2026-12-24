import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Mission from '@/components/ailab/Mission';
import OwnLab from '@/components/ailab/OwnLab';
import CrewArt from '@/components/CrewArt';
import TimeBeat from '@/components/learn/TimeBeat';
import { learner } from '@/lib/learn-access';
import { missionById, missionKey, MISSIONS, OWN } from '@/data/ailab';

type P = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { id } = await params; return { title: id === 'own' ? OWN.title : missionById(id)?.title ?? 'AI Lab' }; }

export default async function MissionPage({ params }: P) {
  const { id } = await params, m = missionById(id), { save, results } = await learner();
  if (!m && id !== OWN.id) notFound();
  const done = !!results.get(missionKey(id))?.solved_at;
  return (
    <div className="stack al-page">
      {save && <TimeBeat strand="ai" />}
      <div><Link href="/ai-lab" className="small">← AI Lab</Link><div className="eyebrow" style={{ marginTop: 8 }}>{m ? `Mission ${m.n} of ${MISSIONS.length}` : 'Free lab'}</div><div className="row"><h1>{m ? `${m.icon} ${m.title}` : `${OWN.icon} ${OWN.title}`}</h1>{done && <span className="badge good">★ Done</span>}</div></div>
      <section className="al-story"><CrewArt id={id === 'labels' ? 'glitch' : id === 'sky' ? 'pip' : 'vinc'} /><p>{m ? m.story : 'Now it is your turn. Choose two things that Vinc should tell apart, give him examples, and see how well he learns. Good first ideas: thumb up or thumb down, a sun or a house, a clap or a whistle.'}</p></section>
      {m ? <Mission key={id} id={id} done={done} save={save} /> : <OwnLab done={done} save={save} />}
    </div>);
}
