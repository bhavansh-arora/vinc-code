/** The AI Lab: ten missions in which a student really trains a small model, and a free lab for the student's own idea. */
import type { ReadySound } from '@/lib/ailab/sound';

export interface Group { name: string; icon: string; /** For small labels under a photo. */ short?: string }
/** The scenes a row of photos comes from (see src/lib/ailab/missions.ts). */
export type Source = 'dry' | 'wet' | 'kite-sky' | 'kite-room' | 'balloon-sky' | 'balloon-room' | 'kite' | 'balloon' | 'other' | 'walker' | 'wheeler' | 'not-student' | 'cat' | 'dog' | 'cow' | 'elephant' | 'toy-kite' | 'toy-ball' | 'toy-umbrella' | 'noisy-bell' | 'noisy-clap' | ReadySound;
export interface Row { id: string; label: string; group: number; from: Source; start: number; max: number; fixed?: boolean; /** How many one press adds or takes away. */ step?: number }
export interface Test { id: string; label: string; group: number; from: Source; n: number; /** The examples he learned from, not new ones. */ seen?: boolean; /** The first seed, if not the usual one. */ at?: number }
export interface Check { ask: string; right: string; wrong: string[]; why: string }
interface Base { id: string; n: number; icon: string; title: string; hook: string; story: string; idea: string; groups: Group[]; goal: number; check: Check; life: string; talk: string; cover: Source[] }
/** The student gives every example its label. `wrong` examples start with the wrong label. */
export interface LabelMission extends Base { kind: 'label'; media: 'picture' | 'sound'; each: { from: Source; group: number; n: number }[]; wrong: number; tests: Test[]; first: string; fix: string }
/** The student decides how many examples of each kind the model gets. */
export interface MixMission extends Base { kind: 'mix'; media?: 'sound'; /** Keeps a list of every training and its result. */ history?: boolean; rows: Row[]; budget?: { group: number; max: number; label: string }; easy: Test[]; easyTitle: string; easySay: string; reveal: string; hard: Test[]; hardTitle: string; problem: string; fix: string }
/** The student decides how sure the model must be before it rings the bell. */
export interface LineMission extends Base { kind: 'line'; rows: Row[]; /** The group that must not be missed. */ watch: number; tests: Test[]; start: number; most: number; first: string; easySay: string; reveal: string; ask: string; missed: string; falsely: string; ring: string; quiet: string; tooLate: string; tooOften: string }
/** No labels at all: the student chooses what the program looks at and how many boxes it fills. */
export interface SortMission extends Base { kind: 'sort'; each: { from: Source; group: number; n: number }[]; first: string; byColour: string; tooFew: string; tooMany: string; name: string }
export type Mission = LabelMission | MixMission | LineMission | SortMission;

const BINS: Group[] = [{ name: 'Blue bin: dry waste', icon: '🟦', short: 'Dry' }, { name: 'Green bin: wet waste', icon: '🟩', short: 'Wet' }], TOYS: Group[] = [{ name: 'Kite', icon: '🪁' }, { name: 'Balloon', icon: '🎈' }];

export const MISSIONS: Mission[] = [
  { id: 'bins', n: 1, kind: 'label', media: 'picture', icon: '♻️', title: 'The two bins', hook: 'Teach Vinc which waste goes in which bin.', cover: ['dry', 'wet', 'dry'],
    story: 'The school has a blue bin for dry waste and a green bin for wet waste. Vinc has never seen either. He cannot follow a rule, because nobody wrote one. He can only learn from your examples.',
    idea: 'An AI learns from examples with labels.', groups: BINS, goal: 90, wrong: 0,
    each: [{ from: 'dry', group: 0, n: 6 }, { from: 'wet', group: 1, n: 6 }], tests: [{ id: 'dry', label: 'New dry waste', group: 0, from: 'dry', n: 10 }, { id: 'wet', label: 'New wet waste', group: 1, from: 'wet', n: 10 }],
    first: 'Tap a bin under every photo. That is called labelling.', fix: 'Look at your labels again. Is every photo in the right bin?',
    check: { ask: 'How did Vinc learn to sort the waste?', right: 'He found what the photos in each group have in common', wrong: ['Someone wrote him a rule for every kind of waste', 'He already knew what a banana peel is', 'He remembered the name of each photo'], why: 'You gave examples and labels, and nothing else. The 20 test photos were new to him, so remembering would not have helped.' },
    life: 'Some recycling centres use a camera and a model like this to sort waste on a moving belt.', talk: 'A leaf goes in the green bin. What would Vinc say about a paper leaf from an art class? Why?' },
  { id: 'ears', n: 2, kind: 'label', media: 'sound', icon: '👂', title: 'Good ears', hook: 'Label twelve sounds, so Vinc can hear the difference.', cover: ['clap', 'bell', 'whistle'],
    story: 'Vinc has a microphone now. To him a sound is a picture: time goes from left to right, low notes are at the bottom and high notes at the top. Listen to each sound, look at its picture, and give it a label.',
    idea: 'A computer turns sound into numbers before it can learn from it.', groups: [{ name: 'Clap', icon: '👏' }, { name: 'Bell', icon: '🔔' }, { name: 'Drum', icon: '🥁' }, { name: 'Whistle', icon: '😗' }], goal: 85, wrong: 0,
    each: [{ from: 'clap', group: 0, n: 3 }, { from: 'bell', group: 1, n: 3 }, { from: 'drum', group: 2, n: 3 }, { from: 'whistle', group: 3, n: 3 }],
    tests: [{ id: 'clap', label: 'New claps', group: 0, from: 'clap', n: 5 }, { id: 'bell', label: 'New bells', group: 1, from: 'bell', n: 5 }, { id: 'drum', label: 'New drums', group: 2, from: 'drum', n: 5 }, { id: 'whistle', label: 'New whistles', group: 3, from: 'whistle', n: 5 }],
    first: 'Press play, then tap the right name. No sound on your computer? The pictures are enough.', fix: 'Play them again and check your labels. Claps are over very quickly. Bells ring on.',
    check: { ask: 'What did Vinc really learn from?', right: 'The numbers in the sound pictures', wrong: ['The names on the buttons', 'The feeling of the music', 'How loud your speaker is'], why: 'Every sound becomes a small table of numbers: how strong each note is at each moment. The model only ever sees those numbers.' },
    life: 'Forest teams use small microphones and models like this to notice a chainsaw or to count bird calls.', talk: 'Which two sounds in your school would be hardest for Vinc to tell apart? Why?' },
  { id: 'labels', n: 3, kind: 'label', media: 'picture', icon: '🏷️', title: 'Glitch and the labels', hook: 'Glitch mixed up some labels. Find them.', cover: ['wet', 'dry', 'wet'],
    story: 'Glitch wanted to help and labelled sixteen photos in ten seconds. Fast, but careless. Train Vinc on Glitch’s labels first, and see what happens.',
    idea: 'Wrong labels teach wrong lessons.', groups: BINS, goal: 100, wrong: 6,
    each: [{ from: 'dry', group: 0, n: 8 }, { from: 'wet', group: 1, n: 8 }], tests: [{ id: 'dry', label: 'New dry waste', group: 0, from: 'dry', n: 10 }, { id: 'wet', label: 'New wet waste', group: 1, from: 'wet', n: 10 }],
    first: 'Do not change anything yet. Press “Train Vinc” and look at his score.', fix: 'Some labels are wrong. Find them, correct them, and train him again.',
    check: { ask: 'Vinc made mistakes on new photos. Whose mistakes were they?', right: 'The mistakes of the person who made the labels', wrong: ['The camera’s', 'Nobody’s, computers are sometimes wrong', 'The mistakes of the new photos'], why: 'The computer did its job both times. It copied the labels it was given, the good ones and the bad ones.' },
    life: 'Teams that build AI often ask two or three people to label the same photo, and talk about the ones where they do not agree.', talk: 'Who should check the labels when an AI helps a doctor?' },
  { id: 'exam', n: 4, kind: 'mix', history: true, icon: '📝', title: 'The exam with the same questions', hook: '100% right. So why does he not know a cat?', cover: ['cat', 'dog', 'cat'],
    story: 'Pocket is in a hurry. “Four photos are enough,” he says: two cats and two dogs. Vinc learns them in a second. Now he has to take an exam.',
    idea: 'Test an AI with things it has never seen, and give it enough examples.', groups: [{ name: 'Cat', icon: '🐱' }, { name: 'Dog', icon: '🐶' }], goal: 90,
    rows: [{ id: 'c', label: 'Cats', group: 0, from: 'cat', start: 2, max: 14, step: 2 }, { id: 'd', label: 'Dogs', group: 1, from: 'dog', start: 2, max: 14, step: 2 }],
    easyTitle: 'The exam: the same four photos', easy: [{ id: 'e1', label: 'The same cats', group: 0, from: 'cat', n: 2, seen: true }, { id: 'e2', label: 'The same dogs', group: 1, from: 'dog', n: 2, seen: true }],
    easySay: 'All right! But he practised with exactly these four photos. What if the questions are new?', reveal: 'Give him new photos', hardTitle: 'Cats and dogs he has never seen', hard: [{ id: 'h1', label: 'New cats', group: 0, from: 'cat', n: 20 }, { id: 'h2', label: 'New dogs', group: 1, from: 'dog', n: 20 }],
    problem: 'He knew the four photos by heart, but not what makes a cat a cat. Four photos are too few for that.', fix: 'Give him more photos, a few at a time, and train him after each step. Watch how the score changes.',
    check: { ask: 'Why did the first exam tell you nothing?', right: 'He had already seen those photos when he learned', wrong: ['Four questions are always too easy', 'The photos were too small', 'He was lucky with the dogs'], why: 'It is easy to be right about something you have seen before. Only new photos show whether he learned the idea.' },
    life: 'AI teams lock a part of their photos away before training. Nobody may use them until the final test.', talk: 'Is it fair if a class practises with the real exam paper? What would the marks tell the teacher?' },
  { id: 'sky', n: 5, kind: 'mix', icon: '🪁', title: 'The blue sky trick', hook: 'He scores 100%, and he still learned the wrong thing.', cover: ['kite-sky', 'balloon-room', 'kite-room'],
    story: 'Pip took photos for Vinc: kites on the roof, and balloons at a birthday party in a room. Every kite has blue sky behind it. Every balloon has a wall behind it.',
    idea: 'An AI can learn a shortcut that you never noticed.', groups: TOYS, goal: 90,
    rows: [{ id: 'ks', label: 'Kites in the sky', group: 0, from: 'kite-sky', start: 12, max: 12 }, { id: 'kr', label: 'Kites in a room', group: 0, from: 'kite-room', start: 0, max: 12 }, { id: 'bs', label: 'Balloons in the sky', group: 1, from: 'balloon-sky', start: 0, max: 12 }, { id: 'br', label: 'Balloons in a room', group: 1, from: 'balloon-room', start: 12, max: 12 }],
    easyTitle: 'New photos from the same places', easy: [{ id: 'e1', label: 'Kites in the sky', group: 0, from: 'kite-sky', n: 10 }, { id: 'e2', label: 'Balloons in a room', group: 1, from: 'balloon-room', n: 10 }],
    easySay: 'Every one is right! Shall we put him to work? Wait. Let us swap the places first.', reveal: 'Swap the places', hardTitle: 'Kites in a room, balloons in the sky', hard: [{ id: 'h1', label: 'Kites in a room', group: 0, from: 'kite-room', n: 10 }, { id: 'h2', label: 'Balloons in the sky', group: 1, from: 'balloon-sky', n: 10 }],
    problem: 'He never learned what a kite is. He learned “blue behind it means kite”. Tap one of the photos he got wrong to see where he looked.', fix: 'Give him kites and balloons in both places, then train him again.',
    check: { ask: 'Why did he score 100% at first and then fail?', right: 'The background gave the answer away, so he used that', wrong: ['He got tired after the first test', 'Kites and balloons look the same', 'He had too many photos'], why: 'The easiest pattern in his photos was the background. A test with the same backgrounds could never show the problem.' },
    life: 'It has happened to real teams: a model that seemed to spot an illness in X-rays had partly learned which hospital the picture came from.', talk: 'You want Vinc to tell cats from dogs. How would you take the photos so that he cannot cheat?' },
  { id: 'unknown', n: 6, kind: 'mix', icon: '☂️', title: 'What is this thing?', hook: 'He has only two words. Show him an umbrella.', cover: ['kite', 'other', 'balloon'],
    story: 'Vinc knows kites and balloons very well, in every place. Today somebody holds up an umbrella, then a football. What will he say?',
    idea: 'An AI can only answer with the choices it was given, and it can be sure and wrong.', groups: [...TOYS, { name: 'Something else', icon: '❔', short: 'Else' }], goal: 90,
    rows: [{ id: 'k', label: 'Kites', group: 0, from: 'kite', start: 10, max: 12 }, { id: 'b', label: 'Balloons', group: 1, from: 'balloon', start: 10, max: 12 }, { id: 'o', label: 'Something else', group: 2, from: 'other', start: 0, max: 16 }],
    easyTitle: 'New kites and balloons', easy: [{ id: 'e1', label: 'New kites', group: 0, from: 'kite', n: 10 }, { id: 'e2', label: 'New balloons', group: 1, from: 'balloon', n: 10 }],
    easySay: 'He knows his kites and balloons. Now show him things he has never seen.', reveal: 'Show him other things', hardTitle: 'Umbrellas, footballs, birds and bags', hard: [{ id: 'h1', label: 'Other things', group: 2, from: 'other', n: 12 }],
    problem: 'He never says “I do not know”. He has two words, so he picks one, and he even says he is sure.', fix: 'Give him a third group, “Something else”, with enough examples. Then train him again.',
    check: { ask: 'Vinc says “Balloon, 95% sure” for a football. What does the 95% tell you?', right: 'How well it fits his choices, not whether he is right', wrong: ['He is right 95 times out of 100', 'The football is almost a balloon', 'He looked at 95 photos'], why: 'He compares the picture with the choices he has. When the right answer is not among them, the number means very little.' },
    life: 'A plant app shown a photo of a shoe may still name a plant. Good apps learn a “not a plant” group too.', talk: 'When should an AI say “I am not sure, please ask a person”?' },
  { id: 'noise', n: 7, kind: 'mix', media: 'sound', icon: '📣', title: 'The bell in the noise', hook: 'Perfect in the quiet room. Lost in the playground.', cover: ['bell', 'noisy-bell', 'noisy-clap'],
    story: 'Vinc should call everybody when the last bell rings, so that nobody misses the bus. He learned bells and claps in a quiet music room. Tomorrow he starts work in the playground.',
    idea: 'Teach an AI in the place where it will work.', groups: [{ name: 'The bell', icon: '🔔', short: 'Bell' }, { name: 'Not the bell', icon: '👏', short: 'Not bell' }], goal: 90,
    rows: [{ id: 'qb', label: 'Bells in a quiet room', group: 0, from: 'bell', start: 8, max: 8 }, { id: 'nb', label: 'Bells in the playground', group: 0, from: 'noisy-bell', start: 0, max: 8 }, { id: 'qc', label: 'Claps in a quiet room', group: 1, from: 'clap', start: 8, max: 8 }, { id: 'nc', label: 'Claps in the playground', group: 1, from: 'noisy-clap', start: 0, max: 8 }],
    easyTitle: 'New sounds in the quiet room', easy: [{ id: 'e1', label: 'New bells', group: 0, from: 'bell', n: 10 }, { id: 'e2', label: 'New claps', group: 1, from: 'clap', n: 10 }],
    easySay: 'Not one mistake. But the bus does not wait in the music room. Let us go outside.', reveal: 'Take him to the playground', hardTitle: 'The same sounds in the playground', hard: [{ id: 'h1', label: 'Bells in the playground', group: 0, from: 'noisy-bell', n: 10 }, { id: 'h2', label: 'Claps in the playground', group: 1, from: 'noisy-clap', n: 10 }],
    problem: 'Play one of the claps he got wrong. The noise goes on and on, just as a bell does. So he hears a bell in every clap.', fix: 'Record some sounds in the playground too, of both kinds. Then train him again.',
    check: { ask: 'What was wrong with his first lessons?', right: 'They were nothing like the place where he has to work', wrong: ['He had heard too few bells', 'Somebody mixed up the labels', 'Claps are too short for a computer'], why: 'The bells and claps were fine, but every one came from a quiet room. He had never met noise, so he could not know that it means nothing.' },
    life: 'Voice assistants are taught with recordings from kitchens, cars and streets, because that is where people talk to them.', talk: 'Vinc should count cars from a photo. You have only sunny photos. What can go wrong in July?' },
  { id: 'alarm', n: 8, kind: 'line', icon: '🐘', title: 'The elephant alarm', hook: 'Ring too late, or ring too often? You decide.', cover: ['elephant', 'cow', 'elephant'],
    story: 'At night elephants walk into the sugar cane, and that is dangerous for them and for the farmers. A camera and Vinc keep watch. When he thinks he sees an elephant, he rings a bell. But cows walk there too.',
    idea: 'An AI makes two kinds of mistakes, and people decide which one is worse.', groups: [{ name: 'Cow', icon: '🐄' }, { name: 'Elephant', icon: '🐘' }], goal: 100, watch: 1, start: 50, most: 2,
    rows: [{ id: 'c', label: 'Cows at night', group: 0, from: 'cow', start: 5, max: 5, fixed: true }, { id: 'e', label: 'Elephants at night', group: 1, from: 'elephant', start: 5, max: 5, fixed: true }],
    tests: [{ id: 'e', label: 'Elephants', group: 1, from: 'elephant', n: 10, at: 1337 }, { id: 'c', label: 'Cows', group: 0, from: 'cow', n: 20, at: 1337 }],
    first: 'He gets five photos of each. Night photos are hard to take, so there are no more.',
    easySay: '27 of 30 photos right, that is 90%. Good enough? Look at which three he got wrong.', reveal: 'Show me his mistakes',
    ask: 'Ring the bell when he is at least this sure that it is an elephant:', missed: 'Elephants missed', falsely: 'Bells for a cow', ring: 'rings', quiet: 'stays quiet',
    tooLate: 'An elephant walked into the field and nobody woke up. Let him ring sooner, even when he is less sure.', tooOften: 'No elephant gets past, but the farmers wake up for cows again and again. Soon they will switch the bell off. Let him be a little more sure.',
    check: { ask: 'You made Vinc ring sooner. What did that cost?', right: 'Sometimes the bell rings for a cow', wrong: ['He forgot what an elephant looks like', 'He needed more photos', 'Nothing, he is now always right'], why: 'Vinc did not get any cleverer. You only moved the line. Missing fewer elephants means waking up for a few cows, and here that is the better mistake.' },
    life: 'In Tamil Nadu, cameras with AI warn railway staff when elephants come near the tracks. A person still decides what to do.', talk: 'An AI looks for a fire in our school. Which mistake is worse? And when an AI decides who copied in an exam?' },
  { id: 'sort', n: 9, kind: 'sort', icon: '🧺', title: 'Nobody wrote labels', hook: 'Eighteen photos, no names. Can he sort them?', cover: ['toy-kite', 'toy-ball', 'toy-umbrella'],
    story: 'Loopa found a box with eighteen photos from the toy shop. Nobody wrote anything on them, and nobody has time to do it. So Vinc gets no labels at all. He can only put photos together that look alike.',
    idea: 'An AI can sort without labels, but people choose what “alike” means.', groups: [{ name: 'Kites', icon: '🪁' }, { name: 'Footballs', icon: '⚽' }, { name: 'Umbrellas', icon: '☂️' }], goal: 100,
    each: [{ from: 'toy-kite', group: 0, n: 6 }, { from: 'toy-ball', group: 1, n: 6 }, { from: 'toy-umbrella', group: 2, n: 6 }],
    first: 'Choose what he looks at and how many boxes he gets. Then let him sort. The shop wants each kind of toy in a box of its own.',
    byColour: 'He did what you asked. The cloth under the toy fills most of the photo, so “the same colours” means the same cloth. He does not know that you care about the toys.',
    tooFew: 'Closer! Each kind stays together, but there are not enough boxes. He cannot tell you how many kinds there are.', tooMany: 'Every box has only one kind of toy, but one kind is spread over two boxes. He fills every box you give him.',
    name: 'Perfectly sorted, and he has no idea what a kite is. Give each box a name.',
    check: { ask: 'Who decided what belongs together?', right: 'You did, when you chose shapes and three boxes', wrong: ['Vinc, he knew that they were toys', 'The camera did', 'Nobody, there is only one way to sort'], why: 'By colour he sorted the cloths, by shape he sorted the toys. Both are correct. Which one is useful is a question for people.' },
    life: 'Music apps and shops put people with similar taste into groups like this. Nobody gives the groups a name first, and they can be wrong about you.', talk: 'How many ways are there to sort the things in your school bag? Which one would help you most tomorrow morning?' },
  { id: 'gate', n: 10, kind: 'mix', icon: '🚪', title: 'The unfair school gate', hook: 'The door opens for almost everyone. Almost.', cover: ['walker', 'wheeler', 'not-student'],
    story: 'A school wants a door that opens by itself when a student comes, and stays shut for bicycles and loaded carts. Vinc gets 12 photos of students and 12 of other things. Nobody looked closely at the photos.',
    idea: 'When some people are missing from the data, the AI works badly for them.', groups: [{ name: 'Student: open', icon: '🔓', short: 'Open' }, { name: 'Not a student: stay shut', icon: '🔒', short: 'Shut' }], goal: 90,
    rows: [{ id: 'w', label: 'Students walking', group: 0, from: 'walker', start: 12, max: 12 }, { id: 'c', label: 'Students in a wheelchair', group: 0, from: 'wheeler', start: 0, max: 12 }, { id: 'n', label: 'Bicycles and carts', group: 1, from: 'not-student', start: 12, max: 12, fixed: true }],
    budget: { group: 0, max: 12, label: 'You have room for 12 photos of students.' },
    easyTitle: 'One morning at the gate', easy: [{ id: 'e1', label: 'Students walking', group: 0, from: 'walker', n: 19 }, { id: 'e2', label: 'Students in a wheelchair', group: 0, from: 'wheeler', n: 1 }, { id: 'e3', label: 'Bicycles and carts', group: 1, from: 'not-student', n: 20 }],
    easySay: 'A very good score for one morning. The principal is happy. Hoot asks: “Good for whom?”', reveal: 'Look at each group', hardTitle: 'Each group on its own', hard: [{ id: 'h1', label: 'Students walking', group: 0, from: 'walker', n: 20 }, { id: 'h2', label: 'Students in a wheelchair', group: 0, from: 'wheeler', n: 20 }, { id: 'h3', label: 'Bicycles and carts', group: 1, from: 'not-student', n: 20 }],
    problem: 'The door stays shut for students in a wheelchair. Vinc has only seen wheels on things that are not students. The average hid it, because this group is small.', fix: 'You cannot add more photos. Share the 12 photos better, then train him again.',
    check: { ask: 'The first report looked excellent. What was missing from it?', right: 'The score for each group of people', wrong: ['The colour of the door', 'The price of the camera', 'The names of the students'], why: 'One average can hide a small group for whom nothing works. Fair teams look at every group, and ask those people before they build.' },
    life: 'Early face recognition made many more mistakes with darker skin, because the photos it learned from were mostly of lighter skin. People measured each group, and that is how it was found.', talk: 'Who could be forgotten by an AI in our school? How would we find out before it is switched on?' }
];
export const missionById = (id: string) => MISSIONS.find(m => m.id === id) ?? null;
export const OWN = { id: 'own', icon: '🧪', title: 'My own AI', hook: 'Your idea, your examples: photos, drawings or sounds.' };
export const OWN_STORY = 'Now it is your turn. Choose two things that Vinc should tell apart, give him examples, and see how well he learns. Good first ideas: thumb up or thumb down, a sun or a house, a clap or a whistle.';
/** How a finished mission is stored in learn_results. */
export const missionKey = (id: string) => `lab-${id}`;
export const LAB_PARTS = [...MISSIONS.map(m => ({ id: m.id, icon: m.icon, title: m.title })), OWN];
