/**
 * Lists every fixed line the game reads aloud, with who says it, for scripts/voice-render.mjs.
 * Run with `npm run voice` (see README: Recorded voices).
 */
const { CHAPTERS, playLevel } = await import('../src/data/play');
const { PROLOGUE, CHAPTER_STORIES } = await import('../src/data/stories');
const { PUZZLES } = await import('../src/data/ct');
const { VOICES, voiceKey, speechText, WIN_CHEERS, winLine, PUZZLE_VOICE, PUZZLE_VOICE_GRADES, BRIDGE_VOICE, BRIDGE_HINT_VOICE } = await import('../src/lib/voice');
const { CREW } = await import('../src/lib/crew');
const { AILAB_VOICE, labLines, ownLine } = await import('../src/lib/ailab/voice');
const { MISSIONS } = await import('../src/data/ailab');
type Speaker = keyof typeof VOICES;

/** Read-aloud form for the voice model: camelCase split, symbols and code operators said as words. */
const OPS: [string, string][] = [[' >= ', ' is at least '], [' <= ', ' is at most '], [' > ', ' is more than '], [' < ', ' is less than '],
  [' // ', ' floor divided by '], [' * ', ' times '], [' + ', ' plus '], [' - ', ' minus '], [' == ', ' equals '], [' / ', ' divided by '],
  [' → ', ' then '], [' = ', ' equals ']];
function spoken(t: string) {
  t = t.replace(/\b([a-z]+)([A-Z][a-z]+)\b/g, '$1 $2').replace(/₹(\d+)/g, '$1 rupees').replaceAll('₹', 'rupees')
    .replaceAll('many * ', 'many stars ').replaceAll('if / elif / else', 'if, elif and else').replaceAll('reverse=True', 'reverse equals True')
    .replace(/\[:(\d+)\]/g, ', first $1').replace(/\[-1\]/g, ', last item').replace(/\[(\d+)\]/g, ' at position $1');
  for (const [a, b] of OPS) t = t.replaceAll(a, b);
  return t.replace(/ %(?=[ .,])/g, ' modulo').replaceAll('★', 'star').replaceAll('✦', 'sparkle').replaceAll('"*"', '"star"')
    .replaceAll('the *', 'the stars').replaceAll('3x4', '3 by 4');
}

/** Puzzles are full of pictures, units and maths signs: say them as words, and turn brackets into a pause. */
const PUZZLE_WORDS: [RegExp, string][] = [[/\s*\(([^)]*)\)/g, ', $1,'], [/,([.,?!:])/g, '$1'], [/(\d)▒(?=\d)/g, '$1, blank, '], [/(\d)▒/g, '$1 blank'], [/▒/g, 'blank'],
  [/☐/g, 'box'], [/🐘/g, 'elephant'], [/🐯/g, 'tiger'], [/🧺/g, 'basket picture'], [/▲/g, 'triangle'], [/●/g, 'circle'], [/ \?$/g, ' question mark?'],
  [/ \+(\d)/g, ' forward $1'], [/alive, peel, leaf,/, 'alive, like a peel or a leaf,'], [/around, half turn/, 'around, half a turn'], [/What is tiger/, 'What is the tiger'], [/ [−–] (?=\d)/g, ' minus '], [/ × /g, ' times '], [/ ÷ /g, ' divided by '], [/(\d) mL\b/g, '$1 millilitres'], [/(\d) kg\b/g, '$1 kilograms'],
  [/(\d) g\b/g, '$1 grams'], [/(\d) cm\b/g, '$1 centimetres'], [/\bcm\b/g, 'centimetres'], [/\b1 (kilogram|litre|metre)s\b/g, '1 $1']];
const spokenPuzzle = (t: string) => PUZZLE_WORDS.reduce((x, [a, b]) => x.replace(a, b), t.replace(/`/g, '')).replace(/,,/g, ',').replace(/\s+/g, ' ').trim();

const lines = new Map<string, { key: string; text: string; say: string; voice: string; tag: string; who: string }>();
const add = (text: string | undefined, who: Speaker, tag = VOICES[who].tag, say?: string) => {
  if (!text || !speechText(text)) return;
  const key = voiceKey(text, who), v = VOICES[who];
  lines.set(key, { key, text: speechText(text), say: spoken(say ?? speechText(text)), voice: v.voice, tag, who });
};

for (const ch of CHAPTERS) for (const id of ch.levels) {
  const p = playLevel(id)!;
  if (p.kind === 'bridge' && !BRIDGE_VOICE) continue;
  if (p.kind === 'junior') {
    const l = p.lesson, tutor = (l.guide ?? (l.type === 'Catch Glitch' ? 'glitch' : ch.tutor)) as Speaker;
    add(`${l.intro} ${l.task}`, tutor); l.hints.forEach(h => add(h, tutor));
  } else if (p.kind === 'python') {
    const l = p.lesson, tutor = (l.guide ?? (l.type === 'Catch Glitch' ? 'glitch' : ch.tutor)) as Speaker;
    add(l.intro, tutor); add(`${l.intro} ${l.task}`, tutor); l.hints.forEach(h => add(h, tutor));
  } else {
    const l = p.level, tutor = l.tutor as Speaker;
    // Code Bridge always reads the intro and the task together.
    if (p.kind !== 'bridge') add(l.say, tutor);
    add(`${l.say} ${l.goal}`, tutor); if (p.kind !== 'bridge' || BRIDGE_HINT_VOICE) l.hints.forEach(h => add(h, tutor));
  }
}
for (const s of [PROLOGUE, ...Object.values(CHAPTER_STORIES)]) for (const sc of s.scenes) add(sc.caption, (sc.speaker ?? 'narrator') as Speaker);
// Lines on the landing page. They come from the game and the stories, so they normally add no new recording.
for (const c of CREW) if (!lines.has(voiceKey(c.hear, c.id))) add(c.hear, c.id);
for (const c of WIN_CHEERS) for (const n of [1, 2, 3]) add(winLine(c, n), 'narrator', '[excited]');
// Common results Glitch reads out in the Junior game.
['Vinc bumped into a crate!', 'Vinc bumped into the edge of the board!', 'Vinc jumped right off the board!', 'Vinc landed on a crate!', 'Not yet. Try again!', 'Not yet!',
  'Use a repeat block.', 'Use a jump() block.', 'Add some blocks first!', 'Vinc got tired after 400 moves.', 'Not quite. The program should print:'].forEach(t => add(t, 'glitch'));
for (let total = 1; total <= 8; total++) for (let got = 0; got < total; got++) add(`Vinc stopped with ${got} of ${total} sparks.`, 'glitch');

for (const p of PUZZLES) if (PUZZLE_VOICE_GRADES.includes(p.grade)) add(p.prompt, PUZZLE_VOICE[p.skill], undefined, spokenPuzzle(p.prompt));

if (AILAB_VOICE) { add(ownLine.text, ownLine.who); for (const m of MISSIONS) for (const l of labLines(m)) add(l.text, l.who); }

if (process.argv.includes('--check')) {
  const fs = await import('node:fs'), path = await import('node:path');
  const file = path.join(import.meta.dirname, '..', 'public', 'voice', 'manifest.json');
  const have = new Set<string>(fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : []);
  const missing = [...lines.values()].filter(l => !have.has(l.key));
  console.log(missing.length ? `${missing.length} of ${lines.size} lines have no recording yet. Run npm run voice.` : `All ${lines.size} lines have a natural recorded voice.`);
  missing.slice(0, 5).forEach(l => console.log('  -', l.who + ':', l.text.slice(0, 70)));
  process.exit(missing.length ? 1 : 0);
}
process.stdout.write(JSON.stringify([...lines.values()], null, 0));
console.error(`${lines.size} lines`);
