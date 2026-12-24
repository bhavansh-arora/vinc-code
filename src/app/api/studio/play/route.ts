import { NextResponse } from 'next/server';
import { getCurrentUser, isReadOnly } from '@/lib/auth';
import { q, now } from '@/lib/db';
import { playStars } from '@/lib/playcore';
import { cleanLog, gameStars, replay } from '@/lib/gamekit';
import { REACTIONS, levelResult, parOf, type GameDraft, type LevelData } from '@/lib/studio';
import { accessTo, getItem, isLive, myPlay, reactionsOf, readData, topScore } from '@/lib/studio-db';

/**
 * A classmate finished (or reacted to) a shared creation. The server runs the program, or plays the recorded moves
 * again, so stars and scores are real. There are no free-text comments: only four friendly reactions.
 */
export async function POST(req: Request) {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: 'Log in to play.' }, { status: 401 });
  const text = await req.text();
  if (text.length > 60000) return NextResponse.json({ error: 'Too large.' }, { status: 413 });
  let body: { id?: number; code?: string; log?: unknown; watched?: boolean; reaction?: string };
  try { body = JSON.parse(text); } catch { return NextResponse.json({ error: 'Bad data.' }, { status: 400 }); }
  const item = getItem(Number(body?.id)), a = item && accessTo(u, item);
  if (!item || !a) return NextResponse.json({ error: 'This is not shared with you.' }, { status: 404 });
  if (!isLive(item)) return NextResponse.json({ ok: true, saved: false });

  let done = false, stars = 0, score = 0;
  if (item.kind === 'level' && body.code !== undefined) {
    const d = readData('level', item.live_data!) as LevelData, r = levelResult(d, String(body.code).slice(0, 5000));
    done = r.passed; if (done) stars = playStars(r.size, parOf(d));
  } else if (item.kind === 'game' && body.log !== undefined) {
    const d = readData('game', item.live_data!) as GameDraft, r = replay(d, cleanLog(body.log));
    done = r.won; score = r.score; if (done) stars = gameStars(r.lives, d.lives);
  } else if (item.kind === 'story' && body.watched) done = true;

  const save = a.classmate && !isReadOnly(u), t = now();
  if (save) {
    if (body.reaction !== undefined) {
      const re = REACTIONS.some(r => r.id === body.reaction) ? body.reaction! : null;
      // Only someone who has finished it can react.
      q.run('UPDATE studio_plays SET reaction = ?, updated_at = ? WHERE item_id = ? AND student_id = ? AND done = 1', re, t, item.id, u.id);
    } else {
      q.run(`INSERT INTO studio_plays (item_id, student_id, done, stars, score, updated_at) VALUES (?, ?, ?, ?, ?, ?)
             ON CONFLICT(item_id, student_id) DO UPDATE SET done = MAX(done, excluded.done), stars = MAX(stars, excluded.stars), score = MAX(score, excluded.score), updated_at = excluded.updated_at`,
        item.id, u.id, done ? 1 : 0, stars, score, t);
    }
  }
  return NextResponse.json({ ok: true, saved: save, done, stars, score, mine: save ? myPlay(item.id, u.id) : null, reactions: reactionsOf(item.id), top: item.kind === 'game' ? topScore(item.id) ?? null : null });
}
