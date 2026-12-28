import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import TimeBeat from '@/components/learn/TimeBeat';
import StudioPlay from '@/components/studio/StudioPlay';
import { requireRole } from '@/lib/auth';
import { gameUser } from '@/lib/brand-db';
import { accessTo, className, getItem, isLive, myPlay, playable, reactionsOf, remixName, topScore } from '@/lib/studio-db';

export const metadata: Metadata = { title: 'Vinc Studio' };

export default async function ItemPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ v?: string }> }) {
  const user = await requireRole('student', 'teacher', 'school', 'admin', 'parent', 'sales');
  if (user.role === 'sales') redirect('/demo/as/student-5?next=/studio');
  const item = getItem(Number((await params).id)), a = item && accessTo(user, item);
  if (!item || !a) notFound();
  const view = a.owner ? 'owner' : a.staff ? 'staff' : a.parent ? 'parent' : 'class', p = playable(item, a, (await searchParams).v), play = a.classmate ? myPlay(item.id, user.id) : undefined;
  return (<>
    {user.role === 'student' && !user.readOnly && item.kind !== 'story' && <TimeBeat strand="ct" />}
    <StudioPlay key={item.id + (p.live ? 'l' : 'd') + item.updated_at} id={item.id} owner={user.id} kind={item.kind} title={p.title} data={p.data} par={p.par} author={view === 'class' ? item.author.split(' ')[0] : item.author} mine={a.owner} live={p.live} user={gameUser(user)}
      view={view} manage={a.manage} status={item.status} sent={item.sent_at} feedback={item.feedback} className={a.section ? className(a.section) : ''}
      reactions={isLive(item) ? reactionsOf(item.id) : {}} reacted={play?.reaction ?? null} done={!!play?.done} top={item.kind === 'game' && isLive(item) ? topScore(item.id) ?? null : null} remixOf={remixName(item)}
      back={view === 'parent' ? { href: '/parent', label: 'My children' } : { href: '/studio', label: 'Studio' }} />
  </>);
}
