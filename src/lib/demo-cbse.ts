/** CBSE pack data for the VINC Demo School: puzzles, AI modules, projects, lesson log and observation notes. Invented people, invented work. */
import { MISSIONS, missionKey } from '../data/ailab';
import type { DatabaseSync as DB } from 'node:sqlite';
import { chaptersForGrade, SKILL_LIST, type Skill } from '../data/ct';
import { labId, modulesForGrade } from '../data/ai';
import { projectsForGrade, RUBRIC, type Project } from '../data/projects';
import { schoolYear, today } from './cbse-rules';

const DAY = 86400_000;
const NOTES: Record<Skill, string[]> = {
  abstract: ['Could say how many cubes were hidden without touching the tower.', 'Needed to turn the model to see the side view. Drawing it on squared paper helped.'],
  pattern: ['Explained the rule in own words before writing the next number.', 'Finds the pattern when the gaps are written down. Next step: do it without writing.'],
  decompose: ['Split the word problem into three small questions and shared them in the group.', 'Tried to solve everything at once. Went better after underlining the clues.'],
  algorithm: ['Wrote clear steps that another group could follow without help.', 'Mixes up left and right turns. Walking the steps on the floor grid helped.']
};
const JOURNAL: Record<number, string> = {
  6: 'The street light near my house is automation because it only follows the time. My mother\u2019s phone knows my voice, so that is AI. The street light never makes a mistake, but it also never learns.',
  7: 'The map app is regression because it gives the minutes. I also think it uses data science, because it looks at many phones on the road.',
  8: 'I taught Vinc circle and cross. My small circle fooled him because all my examples were big. After I added two small ones, he got it right.'
};
const WORK: Record<string, string[]> = {
  'pr-6-1': ['Which tap near our class wastes the most water? The cleaning staff and all of us have this problem.', 'We measure 3 taps for 10 minutes, on Monday and Thursday.', 'Tap A: 180 ml and 190 ml. Tap B: 60 ml and 55 ml. Tap C: 0 ml and 0 ml, in 10 minutes.', 'Tap C did not drip at all, so we checked it again after lunch.', 'Tap A: 185 ml in 10 min = 1,110 ml in an hour = about 26.6 litres a day.', 'If a tap drips more than 50 ml in 10 minutes, then tell the plumber the same day. It worked for 2 new taps.', 'One tap wastes about 800 litres a month. Two of our three taps drip. A new washer costs very little.', 'Next time we would measure at night too, when nobody uses the water.'],
  'pr-7-1': ['We predict the highest temperature of tomorrow so that sports day can be planned.', 'Regression, because the answer is a number.', 'Ten days at 12 noon: 26, 27, 27, 28, 26, 25, 26, 27, 28, 28 degrees.', 'Same place in the shade, same time, same thermometer.', 'Our rule: tomorrow = today, plus 1 if the sky is clear, minus 1 if it is cloudy.', 'We were off by 1, 0 and 1 degrees. The guesser was off by 3, 2 and 1.', 'Rain in the afternoon changed one day completely.', 'We would add humidity and more days.'],
  'pr-8-1': ['Paper cups are thrown into the paper bin, but they have plastic inside.', 'At least 9 of 10 right, because one wrong item can spoil a full bag.', '12 outlines of cups and 12 of paper sheets. Two of us labelled them separately.', 'We disagreed about a paper plate with a shiny side.', 'Cups: 3 of 3 right. Sheets: 2 of 3 right.', 'AI for shapes, keywords for names. We would use both together.', 'Folded paper looked like a cup from the side.', 'Before: 5 of 6. After adding four folded sheets: 6 of 6.']
};

export function seedCbse(db: DB, a: { sectionId: number; grade: number; teacherId: number; students: { id: number; name: string; star: boolean; share: number }[]; rnd: () => number }) {
  const { grade: g, rnd } = a, year = schoolYear(), start = Date.parse(year.start), span = Math.max(1, Math.floor((Date.now() - start) / DAY)), part = Math.min(1, span / 330);
  const iso = (d: number) => new Date(Math.max(start, Date.now() - d * DAY)).toISOString(), dayOf = (d: number) => { const x = today(new Date(Date.now() - d * DAY)); return x < year.start ? year.start : x; };
  /** No lessons on Sundays, not even in the demo. */
  const schoolDay = (d: number) => { const x = dayOf(d); return new Date(x).getUTCDay() === 0 ? dayOf(d + 1) : x; };
  const result = db.prepare('INSERT INTO learn_results (student_id, item_id, tries, stars, solved_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)');
  const time = db.prepare('INSERT INTO learning_time (student_id, day, strand, seconds, updated_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(student_id, day, strand) DO UPDATE SET seconds = seconds + excluded.seconds');
  const log = db.prepare('INSERT INTO lesson_log (section_id, day, strand, minutes, topic, note, by_user, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
  const obs = db.prepare('INSERT INTO observations (section_id, student_id, day, skill, level, note, by_user, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
  const work = db.prepare('INSERT INTO project_work (student_id, project_id, team, notes, submitted_at, rubric, feedback, marked_by, marked_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
  const chapters = chaptersForGrade(g), reached = Math.max(1, Math.round(chapters.length * part)), mods = modulesForGrade(g), modsReached = Math.max(1, Math.round(mods.length * part)), projects = projectsForGrade(g);

  a.students.forEach((s, i) => {
    // Each student is a little stronger in one skill and weaker in another, as in a real class.
    const good = i % 4, weak = (i + 2) % 4;
    const stars = (k: number) => { const r = rnd() + (s.star ? 0.2 : 0) + (k === good ? 0.15 : k === weak ? -0.25 : 0); return r > 0.42 ? 3 : r > 0.12 ? 2 : 1; };
    chapters.slice(0, reached).forEach((c, k) => {
      const back = span * (1 - (k + 0.6) / Math.max(1, reached)) + 1; let did = 0;
      c.puzzles.forEach(p => { if (rnd() > (s.star ? 0.95 : 0.35 + s.share * 0.55)) return; const n = stars(SKILL_LIST.indexOf(p.skill)); did++; result.run(s.id, p.id, 4 - n, n, iso(back), iso(back)); });
      if (did) time.run(s.id, dayOf(back), 'ct', did * (110 + Math.floor(rnd() * 140)), iso(back));
    });
    mods.slice(0, modsReached).forEach((m, k) => {
      const back = span * (1 - (k + 0.7) / modsReached) + 1, full = s.star || rnd() < 0.35 + s.share * 0.5;
      m.labs.forEach((_, z) => { if (full || z === 0) result.run(s.id, labId(m.id, z), 1, 3, iso(back), iso(back)); });
      m.quiz.forEach((p, z) => { if (full || z < 3) { const n = stars(4); result.run(s.id, p.id, 4 - n, n, iso(back), iso(back)); } });
      time.run(s.id, dayOf(back), 'ai', 900 + Math.floor(rnd() * 1500), iso(back));
    });
    // The AI Lab: the featured student is nearly through, the others are somewhere on the way.
    MISSIONS.slice(0, s.star ? 7 : Math.floor(s.share * 6) + (i % 3)).forEach((m, k) => { const back = Math.min(span, 26 - k * 3 - (i % 4)), tries = s.star ? 1 : 1 + ((i * 3 + k * 5 + g * i) % 4 === 0 ? 1 : 0) + ((i * g + k * 3) % 7 === 1 ? 1 : 0); result.run(s.id, missionKey(m.id), tries, 4 - tries, iso(back), iso(back)); });
    if (s.star && JOURNAL[g]) db.prepare('INSERT INTO journal (student_id, ref, text, updated_at) VALUES (?, ?, ?, ?)').run(s.id, g === 8 ? mods[Math.min(1, modsReached - 1)].id : mods[0].id, JOURNAL[g], iso(20));
    if (projects.length && i < 4) {
      const p: Project = projects[0], texts = WORK[p.id], boxes = p.stages.flatMap(x => x.write), marked = i < 2, sent = i < 3;
      const notes = Object.fromEntries(boxes.map((b, z) => [b.id, texts[z]] as [string, string]).filter((_, z) => sent || z < 4));
      const rubric = marked ? JSON.stringify(Object.fromEntries(RUBRIC.map((r, z) => [r.id, i === 0 ? (z === 2 || z === 4 ? 4 : 3) : (z % 2 ? 2 : 3)]))) : null;
      work.run(s.id, p.id, a.students.slice(i, i + 3).map(x => x.name.split(' ')[0]).join(', '), JSON.stringify(notes), sent ? iso(12 - i) : null, rubric,
        marked ? (i === 0 ? 'Very careful measuring, and you tested your idea on something new. For your second project, tell us who might not agree with your solution.' : 'Good question and neat work. Next time, repeat each measurement at least twice.') : null, marked ? a.teacherId : null, marked ? iso(6) : null, iso(6));
      for (let d = 0; d < 6; d++) time.run(s.id, dayOf(14 + d * 5), 'project', 1100 + Math.floor(rnd() * 900), iso(14 + d * 5));
    }
  });

  const lessons = (strand: string, hours: number, topics: string[]) => { const n = Math.round(hours * part * (0.82 + rnd() * 0.16)); for (let k = 0; k < n; k++) { const back = span * (1 - (k + 0.5) / n); log.run(a.sectionId, schoolDay(back), strand, 60, topics[Math.floor(k / n * topics.length)], null, a.teacherId, iso(back)); } };
  lessons('ct', g <= 5 ? 50 : 40, chapters.slice(0, reached).map(c => `Chapter ${c.n}: ${c.title}`));
  if (g >= 6) { lessons('ai', 20, mods.slice(0, modsReached).map(m => `Module ${m.n}: ${m.title}`)); lessons('project', 40, projects.slice(0, part > 0.55 ? 2 : 1).map(p => p.title)); }
  a.students.slice(0, 5).forEach((s, i) => { const k = SKILL_LIST[i % 4]; obs.run(a.sectionId, s.id, dayOf(4 + i * 9), k, i % 2 ? 2 : i === 0 ? 4 : 3, `${s.name.split(' ')[0]}: ${NOTES[k][i % 2].charAt(0).toLowerCase()}${NOTES[k][i % 2].slice(1)}`, a.teacherId, iso(4 + i * 9)); });
  obs.run(a.sectionId, null, dayOf(2), 'algorithm', 3, 'Floor-grid robot game in pairs. Most pairs corrected their own instructions after one try.', a.teacherId, iso(2));
}
