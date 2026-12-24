/** Weeks, seasons, points and names of the VINC League. Plain numbers and words: safe for the browser. */
import { today } from '@/lib/cbse-rules';

/** A week runs from Monday to Sunday, Indian time. A season is eight weeks; the best six count, so a holiday or an exam week does no harm. */
export const SEASON_WEEKS = 8, BEST_WEEKS = 6;
const ANCHOR = Date.parse('2026-06-01T00:00:00Z'), DAY = 86400_000;   // a Monday
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
const index = (week: string) => Math.round((Date.parse(week + 'T00:00:00Z') - ANCHOR) / (7 * DAY));
export const weekAt = (i: number) => iso(ANCHOR + i * 7 * DAY);
/** The Monday of the week that a day belongs to. */
export const weekOf = (day = today()) => weekAt(Math.floor((Date.parse(day + 'T00:00:00Z') - ANCHOR) / (7 * DAY)));
export const seasonOf = (week: string) => Math.floor(index(week) / SEASON_WEEKS);
export const weekInSeason = (week: string) => index(week) - seasonOf(week) * SEASON_WEEKS + 1;
export const weeksOfSeason = (s: number) => Array.from({ length: SEASON_WEEKS }, (_, i) => weekAt(s * SEASON_WEEKS + i));
export const daysLeft = (week: string, day = today()) => 7 - Math.round((Date.parse(day + 'T00:00:00Z') - Date.parse(week + 'T00:00:00Z')) / DAY);
const SEASONS = [['Season of Sparks', '✨'], ['Season of Loops', '🔁'], ['Season of Kites', '🪁'], ['Season of Rivers', '🌊'], ['Season of Rockets', '🚀'], ['Season of Comets', '☄️'], ['Season of Mangoes', '🥭']];
const mod = (a: number, n: number) => ((a % n) + n) % n;
export const seasonName = (s: number) => { const [name, icon] = SEASONS[mod(s, SEASONS.length)]; return { name, icon }; };

const THEMES: [string, string, string][] = [
  ['🥭', 'The Mango Market', 'Tadka’s cart is full, and nobody can find the right box.'], ['🚂', 'The Night Train', 'The signals are mixed up. The train must reach the last station.'],
  ['🏝️', 'The Lost Lagoon', 'Glitch dropped the map in the water. Half of it can still be read.'], ['🎪', 'The Robot Fair', 'Every stall has a riddle. Solve them all and ring the big bell.'],
  ['🏔️', 'The Snow Pass', 'One wrong turn, and the road ends. Plan before you walk.'], ['🔭', 'The Star Watch', 'Hoot counts stars and hears a secret message.'],
  ['🏭', 'The Quiet Factory', 'The machines wait for one good program.'], ['🌧️', 'The First Rain', 'The paths are wet. Find the shortest way home.'],
  ['📚', 'The Midnight Library', 'The books moved by themselves. Put them back in order.'], ['🏏', 'The Big Match', 'The scoreboard is broken. Work out the numbers.'],
  ['🕌', 'The Old Fort', 'A door opens for those who follow the steps exactly.'], ['🛰️', 'The Silent Satellite', 'It sends the same pattern again and again. What does it say?']
];
export const themeOf = (week: string) => { const [icon, title, line] = THEMES[mod(index(week), THEMES.length)]; return { icon, title, line }; };

/** What one student can earn in a week. Trying again always pays: a finished challenge is worth 70 or more. */
export const QUESTIONS = 5, BOARDS = 3, Q_POINTS = [10, 8, 6, 4], BOARD_POINTS = [15, 15, 20], MAX_TRIES = 3;
export interface Mark { t: number; ok: boolean; done: boolean }
export type Marks = Mark[];
export const freshMarks = (): Marks => Array.from({ length: QUESTIONS + BOARDS }, () => ({ t: 0, ok: false, done: false }));
/** Questions: by the number of tries; the last value is for a question that was finished with the answer shown. */
export const pointsFor = (m: Mark, i: number) => (!m.done ? 0 : i < QUESTIONS ? (m.ok ? Q_POINTS[Math.min(m.t, MAX_TRIES) - 1] : Q_POINTS[MAX_TRIES]) : BOARD_POINTS[i - QUESTIONS]);
export const totalPoints = (ms: Marks) => ms.reduce((s, m, i) => s + pointsFor(m, i), 0);
export const LEAGUE_XP = 20;

/**
 * A team's score for a week: the average of its students, from 0 to 100, so big and small classes are equal.
 * One in ten may be away (rounded up) without costing the team anything.
 */
export function teamScore(points: number[], size: number): number {
  if (!size) return 0;
  const count = Math.max(1, size - (size >= 5 ? Math.ceil(size / 10) : 0)), best = [...points].sort((a, b) => b - a).slice(0, count);
  return Math.round(best.reduce((a, b) => a + b, 0) / count);
}
export const MEDALS = [{ id: 'gold', at: 70, icon: '🥇', name: 'Gold' }, { id: 'silver', at: 50, icon: '🥈', name: 'Silver' }, { id: 'bronze', at: 30, icon: '🥉', name: 'Bronze' }] as const;
/** Medals are for reaching a score, not for beating others: every team can have gold. */
export const medalOf = (score: number) => MEDALS.find(m => score >= m.at) ?? null;
export const seasonTotal = (weeks: (number | null)[]) => weeks.filter((x): x is number => x !== null).sort((a, b) => b - a).slice(0, BEST_WEEKS).reduce((a, b) => a + b, 0);
/** Smaller classes play for themselves, but are not shown to others: a team score of three children says too much about each of them. */
export const MIN_TEAM = 5;

export const TEAM_FIRST = ['Brave', 'Clever', 'Cosmic', 'Curious', 'Electric', 'Golden', 'Happy', 'Jungle', 'Lightning', 'Lunar', 'Magic', 'Mighty', 'Monsoon', 'Rainbow', 'Rocket', 'Silver', 'Solar', 'Super', 'Thunder', 'Turbo'];
export const TEAM_LAST = [['Coders', '💻'], ['Comets', '☄️'], ['Dolphins', '🐬'], ['Elephants', '🐘'], ['Falcons', '🦅'], ['Fireflies', '✨'], ['Foxes', '🦊'], ['Gears', '⚙️'], ['Kites', '🪁'], ['Lions', '🦁'], ['Mangoes', '🥭'], ['Octopuses', '🐙'], ['Owls', '🦉'], ['Peacocks', '🦚'], ['Pandas', '🐼'], ['Robots', '🤖'], ['Sparks', '⚡'], ['Stars', '⭐'], ['Tigers', '🐯'], ['Turtles', '🐢']] as const;
export const teamName = (first: number, last: number) => ({ name: `${TEAM_FIRST[mod(first, TEAM_FIRST.length)]} ${TEAM_LAST[mod(last, TEAM_LAST.length)][0]}`, icon: TEAM_LAST[mod(last, TEAM_LAST.length)][1] });
/** The name a class starts with, until its teacher picks another. */
export const firstName = (sectionId: number): [number, number] => [mod(sectionId * 7 + 3, TEAM_FIRST.length), mod(sectionId * 11 + 5, TEAM_LAST.length)];
