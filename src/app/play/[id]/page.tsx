import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import GameJunior from '@/components/play/GameJunior';
import GameBridge from '@/components/play/GameBridge';
import GameAdventure from '@/components/play/GameAdventure';
import GamePython from '@/components/play/GamePython';
import { getCurrentUser } from '@/lib/auth';
import { gameUser } from '@/lib/brand-db';
import { getSection, lessonProgressOf } from '@/lib/data';
import { chaptersOf, nextLevel, playLevel, unlocked } from '@/data/play';
import TimeBeat from '@/components/learn/TimeBeat';
import { gemsOf, predictOf, shuffle } from '@/lib/steps';
import { gemState, xpOf } from '@/lib/steps-db';
import type { GemState } from '@/lib/steps-kit';
import type { GameLevel } from '@/components/play/types';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const p = playLevel((await params).id);
  return { title: p ? (p.kind === 'adventure' || p.kind === 'bridge' ? p.level.title : p.lesson.title) : 'Play' };
}

export default async function LevelPage({ params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id;
  const p = playLevel(id);
  if (!p) notFound();
  const user = await getCurrentUser();
  const staff = !!user && ['admin', 'school', 'teacher'].includes(user.role);
  let saved: { code: string | null; stars: number } | null = null, xp = 0, gems: GemState = {};
  if (user?.role === 'student') {
    const prog = lessonProgressOf(user.id);
    const done = new Set([...prog.values()].filter(r => r.passed_at).map(r => r.lesson_id));
    const grade = user.sectionId ? getSection(user.sectionId)?.grade : undefined;
    if (!unlocked(done, grade).open.has(id)) redirect('/play?track=' + p.chapter.track);
    const row = prog.get(id);
    if (row) saved = { code: row.code, stars: row.passed_at ? Math.max(1, row.stars) : 0 };
    gems = gemState(user.id, id);
    xp = xpOf(user.id, [...prog.values()].map(r => [r.lesson_id, r.stars] as [string, number]));
  }
  const list = chaptersOf(p.chapter.track);
  const base = {
    id, track: p.chapter.track, theme: p.chapter.theme, chapterKey: p.chapter.key, chapterTitle: p.chapter.title,
    chapterNo: list.indexOf(p.chapter) + 1, levelNo: p.index + 1, levelCount: p.chapter.levels.length, next: nextLevel(id), par: p.par,
    gems: gemsOf(id), gemState: gems, predict: predictOf(id)?.pub ?? null,
    trackChapters: list.map(c => ({ key: c.key, levels: c.levels }))
  };
  let level: GameLevel;
  if (p.kind === 'junior') {
    const l = p.lesson;
    if (l.check.kind !== 'blocks') notFound();
    level = {
      ...base, kind: 'junior', title: l.title, tutor: l.guide ?? (l.type === 'Catch Glitch' ? 'glitch' : p.chapter.tutor), intro: l.intro, task: l.task,
      hints: l.hints, maps: l.check.maps, require: l.check.require, starter: l.starter, palette: l.palette ?? ['step', 'turnLeft', 'turnRight'],
      xpType: l.type, boss: l.type === 'Boss', debug: l.type === 'Catch Glitch', ...(staff ? { solution: l.solution } : {})
    };
  } else if (p.kind === 'python') {
    const l = p.lesson, { solution: _s, ...pub } = l; void _s;
    level = {
      ...base, kind: 'python', title: l.title, tutor: l.guide ?? (l.type === 'Catch Glitch' ? 'glitch' : p.chapter.tutor), intro: l.intro, explain: l.explain, example: l.example,
      task: l.task, hints: l.hints, maps: l.check.kind === 'vinc' ? l.check.maps : [], check: pub.check, starter: l.starter, grade: l.grade, free: true,
      xpType: l.type, boss: l.type === 'Boss', debug: l.type === 'Catch Glitch', ...(staff ? { solution: l.solution } : {})
    };
  } else if (p.kind === 'bridge') {
    const l = p.level, answer = l.solution.trim().split('\n');
    level = {
      ...base, kind: 'bridge', title: l.title, tutor: l.tutor, say: l.say, goal: l.goal, mode: l.mode, hints: l.hints, maps: l.check.maps, require: l.check.require, starter: l.starter,
      xpType: l.boss ? 'Boss' : 'Learn', boss: l.boss, blanks: l.blanks,
      // Match levels show the program as pictures: that is the exercise, not a leaked answer.
      ...(l.mode === 'match' ? { pictures: answer.map(x => x.replace('turn_left', 'turnLeft').replace('turn_right', 'turnRight')), tiles: shuffle([...new Set([...answer, ...(l.extra ?? [])])], id) } : {}),
      ...(staff ? { solution: l.solution } : {})
    };
  } else {
    const l = p.level;
    level = {
      ...base, kind: 'adventure', title: l.title, tutor: l.tutor, say: l.say, goal: l.goal, chapter: l.chapter, hints: l.hints, maps: l.check.maps,
      require: l.check.require, starter: l.starter, xpType: l.boss ? 'Boss' : l.debug ? 'Catch Glitch' : 'Puzzle', boss: l.boss, debug: l.debug,
      ...(staff ? { solution: l.solution } : {})
    };
  }
  const u = user ? gameUser(user) : null;
  // Every game level practises one of the CBSE thinking skills, so its time counts as computational thinking.
  const beat = user?.role === 'student' && !user.readOnly ? <TimeBeat strand="ct" /> : null;
  if (level.kind === 'junior') return <>{beat}<GameJunior key={id} level={level} user={u} saved={saved} xp={xp} /></>;
  if (level.kind === 'bridge') return <>{beat}<GameBridge key={id} level={level} user={u} saved={saved} /></>;
  if (level.kind === 'python') return <>{beat}<GamePython key={id} level={level} user={u} saved={saved} xp={xp} /></>;
  return <>{beat}<GameAdventure key={id} level={level} user={u} saved={saved} xp={xp} /></>;
}
