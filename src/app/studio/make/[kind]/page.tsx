import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import TimeBeat from '@/components/learn/TimeBeat';
import MakerFor from '@/components/studio/MakerFor';
import { EMPTY_GAME, EMPTY_LEVEL, EMPTY_STORY, IDEAS } from '@/data/studioIdeas';
import { requireRole } from '@/lib/auth';
import { gameUser } from '@/lib/brand-db';
import { gradeOf } from '@/lib/cbse';
import { KINDS, forPlayers, type Kind } from '@/lib/studio';

export const metadata: Metadata = { title: 'Make something new' };

/** A new creation, empty or from an idea. It is saved at the first change. */
export default async function MakePage({ params, searchParams }: { params: Promise<{ kind: string }>; searchParams: Promise<{ idea?: string; ai?: string }> }) {
  const user = await requireRole('student'), kind = (await params).kind as Kind, grade = gradeOf(user);
  if (!KINDS.includes(kind)) notFound();
  const { idea: id, ai } = await searchParams, idea = IDEAS[kind].find(i => i.id === id && (!i.code || grade >= 5));
  const data = idea ? forPlayers(kind, idea.data) : kind === 'level' ? EMPTY_LEVEL(false) : kind === 'story' ? EMPTY_STORY : EMPTY_GAME;
  return (<>
    {!user.readOnly && kind !== 'story' && <TimeBeat strand="ct" />}
    <MakerFor key={kind + (idea?.id ?? '')} kind={kind} start={{ id: null, title: idea ? idea.title : '', data }} user={gameUser(user)} grade={grade} demo={!!user.readOnly} feedback={null} live={false} remixOf={null} owner={user.id} ai={Number(ai) || undefined} />
  </>);
}
