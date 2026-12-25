/**
 * Starting ideas for Vinc Studio, so nobody has to face an empty page. A student picks one, then changes it.
 * `npm run check:studio` proves that every level can be solved and every game can be won.
 */
import type { GameDraft, Kind, LevelData, StoryData } from '@/lib/studio';

export interface Idea<T = LevelData | StoryData | GameDraft> { id: string; kind: Kind; title: string; blurb: string; /** Level ideas typed as code are for Classes 5 to 8. */ code?: boolean; data: T }

const B3 = ['step', 'turnLeft', 'turnRight'] as const;
const level = (id: string, title: string, blurb: string, d: Omit<LevelData, 'hint'> & { hint?: string }): Idea<LevelData> => ({ id, kind: 'level', title, blurb, ...(d.mode === 'code' ? { code: true } : {}), data: { hint: '', ...d } });

export const LEVEL_IDEAS: Idea<LevelData>[] = [
  level('l-corner', 'Around the corner', 'One turn and two sparks.', { mode: 'blocks', theme: 'meadow', tutor: 'pip', task: 'Collect both sparks. Watch out for the crate!', palette: [...B3], maps: [['......', '....*.', '...#..', '>...*.']],
    solution: 'step()\nstep()\nstep()\nstep()\nturnLeft()\nstep()\nstep()' }),
  level('l-stairs', 'Stair climber', 'The same moves again and again.', { mode: 'blocks', theme: 'hills', tutor: 'loopa', task: 'Climb the stairs. Can you do it with a repeat?', hint: 'What does Vinc do on every stair?', palette: ['step', 'turnLeft', 'turnRight', 'repeat'], maps: [['...*', '..*.', '.*..', '>...']],
    solution: 'repeat 3:\n  step()\n  turnLeft()\n  step()\n  turnRight()' }),
  level('l-hop', 'Crate hopper', 'Jump over the crates.', { mode: 'blocks', theme: 'river', tutor: 'vinc', task: 'Jump over every crate and collect the sparks.', palette: ['step', 'turnLeft', 'turnRight', 'jump', 'repeat'], maps: [['.......', '>#*#*#*', '.......']], solution: 'repeat 3:\n  jump()' }),
  level('l-measure', 'Two long walks', 'Numbers inside step().', { mode: 'code', theme: 'beach', tutor: 'pocket', task: 'Reach both sparks in three lines.', palette: ['step'], maps: [['.......', '......*', '.......', '.......', '>.....*']], solution: 'step(6)\nturn_left()\nstep(3)' }),
  level('l-boards', 'One code, two boards', 'The same program must solve both boards.', { mode: 'code', theme: 'jungle', tutor: 'hoot', task: 'Write one program that works on both boards.', hint: 'Let Vinc walk until he is at the spark.', palette: ['step'], maps: [['......', '>...*.', '......'], ['......', '>.*...', '......']], solution: 'while not at_spark():\n    step(1)' })
];

export const STORY_IDEAS: Idea<StoryData>[] = [
  { id: 's-sorry', kind: 'story', title: 'Glitch says sorry', blurb: 'What did Glitch do this time?', data: { music: 'orchard', scenes: [
    { bg: 'orchard', caption: 'Today Pip baked a cake for everyone.', speaker: 'pip', actors: [{ who: 'pip', x: 35, y: 4, size: 160, act: 'hop' }, { who: 'chest', x: 68, y: 2, size: 90, enter: 'pop' }] },
    { bg: 'orchard', caption: 'Glitch ate the whole cake! Oh no.', speaker: 'glitch', actors: [{ who: 'glitch', x: 60, y: 4, size: 150, enter: 'left', act: 'laugh' }] },
    { bg: 'orchard', caption: '', actors: [{ who: 'glitch', x: 35, y: 4, size: 140 }, { who: 'pip', x: 65, y: 4, size: 140 }] }
  ] } },
  { id: 's-rocket', kind: 'story', title: 'The missing rocket part', blurb: 'Where is it hidden, and who finds it?', data: { music: 'space', scenes: [
    { bg: 'space', caption: 'The rocket will not start. One part is missing!', speaker: 'vinc', actors: [{ who: 'rocket', x: 68, y: 2, size: 190, act: 'shake' }, { who: 'vinc', x: 28, y: 4, size: 150, act: 'wave' }] },
    { bg: 'jungle', caption: 'Hoot looks for it in the jungle.', speaker: 'hoot', actors: [{ who: 'hoot', x: 30, y: 6, size: 150, enter: 'left', act: 'walk' }, { who: 'part', x: 76, y: 24, size: 60, act: 'float' }] },
    { bg: 'space', caption: '', fx: 'sparkles', actors: [{ who: 'rocket', x: 50, y: 4, size: 200, act: 'launch' }] }
  ] } },
  { id: 's-party', kind: 'story', title: "Loopa's birthday", blurb: 'A surprise party with the whole crew.', data: { music: 'meadow', scenes: [
    { bg: 'meadow', caption: 'It is Loopa’s birthday, but nobody said a word.', speaker: 'loopa', actors: [{ who: 'loopa', x: 50, y: 4, size: 160, act: 'walk', enter: 'left' }] },
    { bg: 'kitchen', caption: '', actors: [{ who: 'tadka', x: 40, y: 4, size: 160, act: 'dance' }] }
  ] } }
];

export const GAME_IDEAS: Idea<GameDraft>[] = [
  { id: 'g-dash', kind: 'game', title: 'Spark dash', blurb: 'Collect everything, then run to the door.', data: { theme: 'meadow', goal: 'Collect every spark to open the door. Keep away from Glitch!', hero: 'vinc', item: 'spark', lives: 3, time: 60,
    foes: [{ who: 'glitch', move: 'sideways', speed: 2 }],
    map: ['H...#.....*.', '.##.#.###.#.', '.#..*.#.....', '.#.##.#.##.#', '........a...', '.##.#.#.##.#', '.*..#.#..*.D', '....#...#...'],
    rules: [{ when: 'item', do: 'points', n: 10 }, { when: 'allitems', do: 'open' }, { when: 'a', do: 'hurt' }, { when: 'door', do: 'win' }] } },
  { id: 'g-friends', kind: 'game', title: 'Find your friends', blurb: 'Touching a friend gives you points.', data: { theme: 'beach', goal: 'Say hello to every friend before the time is up.', hero: 'pip', item: 'spark', lives: 3, time: 45,
    foes: [{ who: 'loopa', move: 'wander', speed: 1 }, { who: 'pocket', move: 'updown', speed: 2 }],
    map: ['............', '.H..#....a..', '....#.......', '.##....##...', '......b.....', '.a..#....##.', '....#.......', '.........a..'],
    rules: [{ when: 'a', do: 'points', n: 20 }, { when: 'a', do: 'gone' }, { when: 'b', do: 'points', n: 40 }, { when: 'b', do: 'say', text: 'Hello!' }, { when: 'b', do: 'gone' }, { when: 'score', at: 100, do: 'win' }] } },
  { id: 'g-escape', kind: 'game', title: 'Run from Glitch', blurb: 'Stay free until the clock stops.', data: { theme: 'jungle', goal: 'Do not get caught for 20 seconds!', hero: 'hoot', item: 'chest', lives: 3, time: 20,
    foes: [{ who: 'glitch', move: 'chase', speed: 2 }],
    map: ['H..........*', '.##.##.##.#.', '.#..*...#...', '...#.##.#.#.', '.#.#....#.#.', '.#...##...#.', '.##.#..#.##.', '*....*.....a'],
    rules: [{ when: 'item', do: 'points', n: 5 }, { when: 'a', do: 'hurt' }, { when: 'time', do: 'win' }] } },
  { id: 'g-hands', kind: 'game', title: 'Magic hands', blurb: 'Vinc watches your hands. A thumb jumps over walls, an open hand stops everyone.', data: { theme: 'lagoon', goal: 'Show a thumb to jump over a wall. Show an open hand to freeze the others. Collect every chest!', hero: 'vinc', item: 'chest', lives: 3, time: 120,
    foes: [{ who: 'glitch', move: 'updown', speed: 2 }, { who: 'hoot', move: 'chase', speed: 1 }],
    map: ['H..#..*#....', '...#...#....', '.*.#...#..*.', '...#.a.#....', '...#...#....', '...#...#..b.', '...#.*.#...*', '*..#...#...D'],
    rules: [{ when: 's1', do: 'jump' }, { when: 's2', do: 'freeze', n: 4 }, { when: 'item', do: 'points', n: 10 }, { when: 'allitems', do: 'open' }, { when: 'a', do: 'hurt' }, { when: 'b', do: 'hurt' }, { when: 'door', do: 'win' }],
    ai: { mode: 'camera', signs: ['Thumb up', 'Open hand'], sure: 70, only: false } } },
  { id: 'g-listen', kind: 'game', title: 'Listen, Nova!', blurb: 'No keys. Say Go, Stop and Jump, and Nova does it.', data: { theme: 'factory', goal: 'Tell Nova what to do: Go, Stop or Jump. Do not walk into the machines!', hero: 'nova', item: 'part', lives: 5, time: 0,
    foes: [{ who: 'glitch', move: 'updown', speed: 1 }, { who: 'loopa', move: 'updown', speed: 1 }],
    map: ['############', '###.#####.##', '###.#####.##', 'H*.a.#*.#b*D', '###.#####.##', '###.#####.##', '############', '############'],
    rules: [{ when: 's1', do: 'right' }, { when: 's2', do: 'stop' }, { when: 's3', do: 'jump' }, { when: 'item', do: 'points', n: 10 }, { when: 'allitems', do: 'open' }, { when: 'a', do: 'hurt' }, { when: 'b', do: 'hurt' }, { when: 'door', do: 'win' }],
    ai: { mode: 'sound', signs: ['Go', 'Stop', 'Jump'], sure: 60, only: true } } }
];
export const IDEAS: Record<Kind, Idea[]> = { level: LEVEL_IDEAS, story: STORY_IDEAS, game: GAME_IDEAS };

export const EMPTY_LEVEL = (code: boolean): LevelData => ({ mode: code ? 'code' : 'blocks', theme: 'meadow', tutor: 'vinc', task: '', hint: '', maps: [['.......', '.......', '.......', '.......', '>......']], palette: [...B3], solution: '' });
export const EMPTY_STORY: StoryData = { music: 'story', scenes: [{ bg: 'meadow', caption: '', actors: [{ who: 'vinc', x: 50, y: 4, size: 160, act: 'wave' }] }] };
export const EMPTY_GAME: GameDraft = { theme: 'meadow', goal: '', hero: 'vinc', item: 'spark', lives: 3, time: 60, foes: [], map: Array.from({ length: 8 }, (_, r) => (r === 7 ? 'H...........' : '............')), rules: [{ when: 'item', do: 'points', n: 10 }] };
