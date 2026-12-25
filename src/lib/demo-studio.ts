/** Vinc Studio work for the VINC Demo School. Invented children, invented work; `npm run check:studio` checks that all of it can be solved or won. */
import type { DatabaseSync as DB } from 'node:sqlite';
import type { GameDraft, Kind, LevelData, StoryData } from './studio';

interface Work { kind: Kind; title: string; data: LevelData | StoryData | GameDraft; /** Classes it suits. */ from: number; to: number }
const L = (title: string, from: number, to: number, data: LevelData): Work => ({ kind: 'level', title, from, to, data });
const BASIC: LevelData['palette'] = ['step', 'turnLeft', 'turnRight'], LOOP: LevelData['palette'] = [...BASIC, 'repeat'], JUMP: LevelData['palette'] = [...BASIC, 'jump', 'repeat'];

export const DEMO_WORK: Work[] = [
  L('My secret garden', 3, 4, { mode: 'blocks', theme: 'orchard', tutor: 'pip', task: 'Find the three sparks hidden behind my trees.', hint: 'Go up first!', palette: BASIC, maps: [['*....*', '.####.', '.#..#.', '^#..#*']], solution: 'step()\nstep()\nstep()\nturnRight()\nstep()\nstep()\nstep()\nstep()\nstep()\nturnRight()\nstep()\nstep()\nstep()' }),
  L('Square dance', 4, 4, { mode: 'blocks', theme: 'hills', tutor: 'loopa', task: 'Walk around the whole square. Use a repeat!', hint: 'A square has 4 sides.', palette: LOOP, maps: [['*..*', '.##.', '.##.', '>..*']], solution: 'repeat 4:\n  repeat 3:\n    step()\n  turnLeft()' }),
  L('Kangaroo road', 4, 5, { mode: 'blocks', theme: 'river', tutor: 'pocket', task: 'Hop like Pocket over all the crates.', hint: '', palette: JUMP, maps: [['......*', '......#', '>#.#.#*']], solution: 'repeat 3:\n  jump()\nturnLeft()\njump()' }),
  L('Glitch blocked my road', 5, 8, { mode: 'code', theme: 'canyon', tutor: 'hoot', task: 'One program, two boards. The crate moves!', hint: 'Ask blocked() before every step.', palette: ['step'], maps: [['.....', '>.#..', '.....', '.*...'], ['.....', '>..#.', '.....', '..*..']], solution: 'while not blocked():\n    step(1)\nturn_right()\nstep(2)' }),
  L('The spiral', 6, 8, { mode: 'code', theme: 'space', tutor: 'nova', task: 'Follow the spiral to the middle and collect every spark.', hint: 'Each side is a little shorter.', palette: ['step'], maps: [['>...*', '####.', '*.*#.', '.###.', '*...*']], solution: 'step(4)\nfor i in range(2):\n    turn_right()\n    step(4)\nturn_right()\nstep(2)\nturn_right()\nstep(2)' }),
  { kind: 'story', title: 'The mango thief', from: 3, to: 5, data: { music: 'orchard', scenes: [
    { bg: 'orchard', caption: 'Every morning one mango was missing from the tree.', actors: [{ who: 'pip', x: 30, y: 4, size: 140, act: 'shake' }, { who: 'chest', x: 72, y: 2, size: 90 }] },
    { bg: 'orchard', caption: 'I will stay awake tonight and watch, said Hoot.', speaker: 'hoot', fx: 'night', actors: [{ who: 'hoot', x: 50, y: 20, size: 150, act: 'float' }] },
    { bg: 'orchard', caption: 'It was Glitch! He wanted to make mango juice for all of us.', speaker: 'glitch', actors: [{ who: 'glitch', x: 62, y: 4, size: 150, enter: 'right', act: 'sneak' }, { who: 'hoot', x: 24, y: 4, size: 130, flip: true }] },
    { bg: 'kitchen', caption: 'Next time, please ask first! Then everyone drank mango juice.', speaker: 'tadka', fx: 'sparkles', actors: [{ who: 'tadka', x: 50, y: 4, size: 160, act: 'dance' }, { who: 'pip', x: 18, y: 4, size: 110, act: 'hop' }, { who: 'glitch', x: 82, y: 4, size: 110, act: 'wave' }] }
  ] } },
  { kind: 'story', title: 'Vinc goes to Hampi', from: 5, to: 8, data: { music: 'canyon', scenes: [
    { bg: 'canyon', caption: 'Our class went to Hampi, and Vinc came with us in my bag.', speaker: 'vinc', actors: [{ who: 'vinc', x: 40, y: 4, size: 160, enter: 'pop', act: 'wave' }, { who: 'map', x: 78, y: 20, size: 100 }] },
    { bg: 'canyon', caption: 'The map had a mistake, so we walked in a loop three times!', speaker: 'loopa', actors: [{ who: 'loopa', x: 34, y: 4, size: 140, act: 'walk' }, { who: 'vinc', x: 66, y: 4, size: 140, act: 'spin' }] },
    { bg: 'bazaar', caption: 'Then Pocket counted our steps and found the way back to the bus.', speaker: 'pocket', fx: 'sparkles', actors: [{ who: 'pocket', x: 50, y: 4, size: 170, act: 'hop' }] }
  ] } },
  { kind: 'game', title: 'Mango rush', from: 3, to: 8, data: { theme: 'orchard', goal: 'Collect all the treasure before the time is up. Glitch wants it too!', hero: 'pip', item: 'chest', lives: 3, time: 60,
    foes: [{ who: 'glitch', move: 'updown', speed: 2 }], map: ['*....a....*.', '.##.....##..', '.#..*....#..', '............', '...#....#...', '.#......*...', '.##.....##..', 'H....*.....*'],
    rules: [{ when: 'item', do: 'points', n: 10 }, { when: 'item', do: 'seconds', n: 2 }, { when: 'a', do: 'hurt' }, { when: 'allitems', do: 'win' }] } },
  { kind: 'game', title: 'Moon maze', from: 5, to: 8, data: { theme: 'space', goal: 'Find 3 rocket parts, then get back to the rocket door.', hero: 'nova', item: 'part', lives: 3, time: 90,
    foes: [{ who: 'glitch', move: 'chase', speed: 1 }, { who: 'hoot', move: 'wander', speed: 1 }], map: ['H..#......*.', '.#.#.###.##.', '.#...#......', '.###.#.##.#.', 'D....#..#.#*', '.###...a..#.', '...#.##.#...', '.*....#...b.'],
    rules: [{ when: 'item', do: 'points', n: 20 }, { when: 'allitems', do: 'open' }, { when: 'allitems', do: 'say', text: 'Back to the rocket!' }, { when: 'a', do: 'hurt' }, { when: 'b', do: 'seconds', n: 5 }, { when: 'door', do: 'win' }] } },
  { kind: 'game', title: 'Magic pen', from: 3, to: 8, data: { theme: 'kitchen', goal: 'Draw a zigzag to jump over the wall. Draw a circle and nobody can move!', hero: 'tadka', item: 'chest', lives: 3, time: 90,
    foes: [{ who: 'glitch', move: 'chase', speed: 1 }, { who: 'loopa', move: 'sideways', speed: 2 }], map: ['H.....#...*.', '......#.....', '....*.#..b..', '......#.....', '......#.....', '.*....#...*.', '......#....D', '....a.#.....'],
    rules: [{ when: 's1', do: 'freeze', n: 4 }, { when: 's2', do: 'jump' }, { when: 'item', do: 'points', n: 10 }, { when: 'allitems', do: 'open' }, { when: 'a', do: 'hurt' }, { when: 'b', do: 'hurt' }, { when: 'door', do: 'win' }],
    ai: { mode: 'draw', signs: ['Circle', 'Zigzag'], sure: 70, only: false } } }
];

const DAY = 86400_000;
/** Two or three things on show in every class, one waiting for the teacher, and one the teacher sent back. */
export function seedStudio(db: DB, a: { sectionId: number; grade: number; teacherId: number; students: number[]; rnd: () => number }) {
  const iso = (d: number) => new Date(Date.now() - d * DAY).toISOString(), work = DEMO_WORK.filter(w => a.grade >= w.from && a.grade <= w.to);
  const add = db.prepare(`INSERT INTO studio_items (student_id, kind, title, data, status, sent_at, feedback, live_title, live_data, live_section, live_at, checked_by, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  const play = db.prepare('INSERT INTO studio_plays (item_id, student_id, done, stars, score, reaction, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)');
  const kinds = ['fun', 'clever', 'tricky', 'pretty'];
  work.forEach((w, k) => {
    // The star of the class (the demo profile) made the first one; the last one is still waiting for the teacher.
    const who = a.students[k % a.students.length], json = JSON.stringify(w.data), at = 3 + k * 4, waiting = k === 1 + a.grade % (work.length - 1);
    if (waiting) { add.run(who, w.kind, w.title, json, 'sent', iso(0.3 + k / 10), null, null, null, null, null, null, iso(2), iso(0.3)); return; }
    const id = Number(add.run(who, w.kind, w.title, json, 'live', null, null, w.title, json, a.sectionId, iso(at), a.teacherId, iso(at + 2), iso(at)).lastInsertRowid);
    a.students.forEach((s, i) => { if (s === who || a.rnd() < 0.35 || i === 0) return; const done = a.rnd() < 0.85; play.run(id, s, done ? 1 : 0, done && w.kind !== 'story' ? 1 + Math.floor(a.rnd() * 3) : 0, w.kind === 'game' ? 10 * (1 + Math.floor(a.rnd() * 5)) : 0, done && a.rnd() < 0.7 ? kinds[Math.floor(a.rnd() * 4)] : null, iso(at * a.rnd())); });
  });
  // The demo student also has work in progress, with a note from the teacher.
  const story: StoryData = { music: 'beach', scenes: [{ bg: 'beach', caption: 'Pocket found a map in a bottle.', speaker: 'pocket', actors: [{ who: 'pocket', x: 40, y: 4, size: 150, act: 'hop' }, { who: 'map', x: 74, y: 14, size: 90, enter: 'drop' }] }, { bg: 'beach', caption: 'The end.', actors: [{ who: 'chest', x: 50, y: 4, size: 110, enter: 'pop' }] }] };
  add.run(a.students[0], 'story', 'Treasure island', JSON.stringify(story), 'returned', null, 'Lovely start! What happens between finding the map and the end? Add one or two scenes.', null, null, null, null, a.teacherId, iso(3), iso(1));
}
