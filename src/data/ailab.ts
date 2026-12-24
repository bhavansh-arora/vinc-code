/** The AI Lab: six missions in which a student really trains a small model, and a free lab for the student's own idea. */
import type { ReadySound } from '@/lib/ailab/sound';

export interface Group { name: string; icon: string; /** For small labels under a photo. */ short?: string }
/** The scenes a row of photos comes from (see src/lib/ailab/missions.ts). */
export type Source = 'dry' | 'wet' | 'kite-sky' | 'kite-room' | 'balloon-sky' | 'balloon-room' | 'kite' | 'balloon' | 'other' | 'walker' | 'wheeler' | 'not-student' | ReadySound;
export interface Row { id: string; label: string; group: number; from: Source; start: number; max: number; fixed?: boolean }
export interface Test { id: string; label: string; group: number; from: Source; n: number }
export interface Check { ask: string; right: string; wrong: string[]; why: string }
interface Base { id: string; n: number; icon: string; title: string; hook: string; story: string; idea: string; groups: Group[]; goal: number; check: Check; life: string; talk: string; cover: Source[] }
/** The student gives every example its label. `wrong` examples start with the wrong label. */
export interface LabelMission extends Base { kind: 'label'; media: 'picture' | 'sound'; each: { from: Source; group: number; n: number }[]; wrong: number; tests: Test[]; first: string; fix: string }
/** The student decides how many examples of each kind the model gets. */
export interface MixMission extends Base { kind: 'mix'; rows: Row[]; budget?: { group: number; max: number; label: string }; easy: Test[]; easyTitle: string; easySay: string; reveal: string; hard: Test[]; hardTitle: string; problem: string; fix: string }
export type Mission = LabelMission | MixMission;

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
  { id: 'sky', n: 4, kind: 'mix', icon: '🪁', title: 'The blue sky trick', hook: 'He scores 100%, and he still learned the wrong thing.', cover: ['kite-sky', 'balloon-room', 'kite-room'],
    story: 'Pip took photos for Vinc: kites on the roof, and balloons at a birthday party in a room. Every kite has blue sky behind it. Every balloon has a wall behind it.',
    idea: 'An AI can learn a shortcut that you never noticed.', groups: TOYS, goal: 90,
    rows: [{ id: 'ks', label: 'Kites in the sky', group: 0, from: 'kite-sky', start: 12, max: 12 }, { id: 'kr', label: 'Kites in a room', group: 0, from: 'kite-room', start: 0, max: 12 }, { id: 'bs', label: 'Balloons in the sky', group: 1, from: 'balloon-sky', start: 0, max: 12 }, { id: 'br', label: 'Balloons in a room', group: 1, from: 'balloon-room', start: 12, max: 12 }],
    easyTitle: 'New photos from the same places', easy: [{ id: 'e1', label: 'Kites in the sky', group: 0, from: 'kite-sky', n: 10 }, { id: 'e2', label: 'Balloons in a room', group: 1, from: 'balloon-room', n: 10 }],
    easySay: 'Every one is right! Shall we put him to work? Wait. Let us swap the places first.', reveal: 'Swap the places', hardTitle: 'Kites in a room, balloons in the sky', hard: [{ id: 'h1', label: 'Kites in a room', group: 0, from: 'kite-room', n: 10 }, { id: 'h2', label: 'Balloons in the sky', group: 1, from: 'balloon-sky', n: 10 }],
    problem: 'He never learned what a kite is. He learned “blue behind it means kite”. Tap one of the photos he got wrong to see where he looked.', fix: 'Give him kites and balloons in both places, then train him again.',
    check: { ask: 'Why did he score 100% at first and then fail?', right: 'The background gave the answer away, so he used that', wrong: ['He got tired after the first test', 'Kites and balloons look the same', 'He had too many photos'], why: 'The easiest pattern in his photos was the background. A test with the same backgrounds could never show the problem.' },
    life: 'It has happened to real teams: a model that seemed to spot an illness in X-rays had partly learned which hospital the picture came from.', talk: 'You want Vinc to tell cats from dogs. How would you take the photos so that he cannot cheat?' },
  { id: 'unknown', n: 5, kind: 'mix', icon: '☂️', title: 'What is this thing?', hook: 'He has only two words. Show him an umbrella.', cover: ['kite', 'other', 'balloon'],
    story: 'Vinc knows kites and balloons very well, in every place. Today somebody holds up an umbrella, then a football. What will he say?',
    idea: 'An AI can only answer with the choices it was given, and it can be sure and wrong.', groups: [...TOYS, { name: 'Something else', icon: '❔', short: 'Else' }], goal: 90,
    rows: [{ id: 'k', label: 'Kites', group: 0, from: 'kite', start: 10, max: 12 }, { id: 'b', label: 'Balloons', group: 1, from: 'balloon', start: 10, max: 12 }, { id: 'o', label: 'Something else', group: 2, from: 'other', start: 0, max: 16 }],
    easyTitle: 'New kites and balloons', easy: [{ id: 'e1', label: 'New kites', group: 0, from: 'kite', n: 10 }, { id: 'e2', label: 'New balloons', group: 1, from: 'balloon', n: 10 }],
    easySay: 'He knows his kites and balloons. Now show him things he has never seen.', reveal: 'Show him other things', hardTitle: 'Umbrellas, footballs, birds and bags', hard: [{ id: 'h1', label: 'Other things', group: 2, from: 'other', n: 12 }],
    problem: 'He never says “I do not know”. He has two words, so he picks one, and he even says he is sure.', fix: 'Give him a third group, “Something else”, with enough examples. Then train him again.',
    check: { ask: 'Vinc says “Balloon, 95% sure” for a football. What does the 95% tell you?', right: 'How well it fits his choices, not whether he is right', wrong: ['He is right 95 times out of 100', 'The football is almost a balloon', 'He looked at 95 photos'], why: 'He compares the picture with the choices he has. When the right answer is not among them, the number means very little.' },
    life: 'A plant app shown a photo of a shoe may still name a plant. Good apps learn a “not a plant” group too.', talk: 'When should an AI say “I am not sure, please ask a person”?' },
  { id: 'gate', n: 6, kind: 'mix', icon: '🚪', title: 'The unfair school gate', hook: 'The door opens for almost everyone. Almost.', cover: ['walker', 'wheeler', 'not-student'],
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
/** How a finished mission is stored in learn_results. */
export const missionKey = (id: string) => `lab-${id}`;
export const LAB_PARTS = [...MISSIONS.map(m => ({ id: m.id, icon: m.icon, title: m.title })), OWN];
