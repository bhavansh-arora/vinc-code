import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import TimeBeat from '@/components/learn/TimeBeat';
import MakerFor from '@/components/studio/MakerFor';
import { requireRole } from '@/lib/auth';
import { gameUser } from '@/lib/brand-db';
import { gradeOf } from '@/lib/cbse';
import { getItem, isLive, readData, remixName } from '@/lib/studio-db';

export const metadata: Metadata = { title: 'Vinc Studio' };

export default async function EditPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole('student'), item = getItem(Number((await params).id));
  if (!item || item.student_id !== user.id) notFound();
  // While the teacher is looking at it, it cannot change.
  if (item.status === 'sent') redirect(`/studio/${item.id}`);
  return (<>
    {!user.readOnly && item.kind !== 'story' && <TimeBeat strand="ct" />}
    <MakerFor kind={item.kind} start={{ id: item.id, title: item.title, data: readData(item.kind, item.data) }} user={gameUser(user)} grade={gradeOf(user)} demo={!!user.readOnly} feedback={item.feedback} live={isLive(item)} remixOf={remixName(item)} owner={user.id} />
  </>);
}
