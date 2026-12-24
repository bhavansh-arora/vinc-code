import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import PuzzlePlayer from '@/components/learn/PuzzlePlayer';
import TimeBeat from '@/components/learn/TimeBeat';
import { chapterOf, publicPuzzle } from '@/data/ct';
import { doneMap, learner } from '@/lib/learn-access';

const find = (id: string) => { const m = /^([3-8])-(\d{1,2})$/.exec(id); return m ? chapterOf(Number(m[1]), Number(m[2])) : undefined; };
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> { const c = find((await params).id); return { title: c ? c.title : 'Think Lab' }; }

export default async function ChapterPage({ params }: { params: Promise<{ id: string }> }) {
  const c = find((await params).id);
  if (!c) notFound();
  const { save, results } = await learner(c.grade), next = chapterOf(c.grade, c.n + 1);
  return (
    <div className="stack learn-narrow">
      {save && <TimeBeat strand="ct" />}
      <div><Link href={`/learn?grade=${c.grade}`} className="small">← Think Lab</Link><div className="eyebrow" style={{ marginTop: 8 }}>Class {c.grade} · Chapter {c.n}</div><h1>{c.title}</h1></div>
      <PuzzlePlayer key={`${c.grade}-${c.n}`} puzzles={c.puzzles.map(publicPuzzle)} start={doneMap(c.puzzles.map(p => p.id), results)} back={{ href: `/learn?grade=${c.grade}`, label: 'All chapters' }} next={next && { href: `/learn/ct/${next.grade}-${next.n}`, label: `Chapter ${next.n}: ${next.title}` }} />
    </div>
  );
}
