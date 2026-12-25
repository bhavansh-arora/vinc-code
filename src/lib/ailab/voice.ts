/** What can be read aloud in a mission, and who says it. The mission pages and the recording list (scripts/voice-lines.mts) both use this. */
import { OWN_STORY, type Mission } from '@/data/ailab';
import type { CharId } from '@/lib/crew';
import type { Speaker } from '@/lib/voice';

/** The AI Lab lines are recorded. If this is false they are left out of the recording list, and lines without a recording get no read-aloud button. */
export const AILAB_VOICE: boolean = true;
export interface Line { who: Speaker; text: string }
/** The friend in the picture at the top of each mission. */
export const FRIEND: Record<string, CharId> = { labels: 'glitch', exam: 'pocket', sky: 'pip', sort: 'loopa' };
/** The stories are about Vinc and his friends, so the narrator tells them. */
export const storyLine = (m: Mission): Line => ({ who: 'narrator', text: m.story });
const hoot = (text: string): Line => ({ who: 'hoot', text });
export const ownLine: Line = { who: 'narrator', text: OWN_STORY };
export const askLine = (m: Mission) => hoot(m.check.ask);
export const whyLine = (m: Mission) => hoot(m.check.why);
export const endLine = (m: Mission) => hoot(`Remember: ${m.idea} ${m.life} ${m.talk}`);
/** The help in the middle of a mission, in the order it appears. */
export function helpLines(m: Mission): Line[] {
  if (m.kind === 'label') return [hoot(m.first), hoot(m.fix)];
  if (m.kind === 'mix') return [hoot(m.easySay), hoot(`${m.problem} ${m.fix}`)];
  if (m.kind === 'line') return [hoot(m.easySay), hoot(m.tooLate), hoot(m.tooOften)];
  return [hoot(m.first), hoot(m.byColour), hoot(m.tooFew), hoot(m.tooMany), hoot(m.name)];
}
export const labLines = (m: Mission): Line[] => [storyLine(m), ...helpLines(m), askLine(m), whyLine(m), endLine(m)];
