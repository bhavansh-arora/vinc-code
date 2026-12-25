/** What can be read aloud in a mission, and who says it. The mission pages and the recording list (scripts/voice-lines.mts) both use this. */
import { OWN_STORY, type Mission } from '@/data/ailab';
import type { CharId } from '@/lib/crew';

/** Set to true to add the AI Lab to the recording list, then run `npm run voice` (it uses ElevenLabs credits). Until then the pages have no read-aloud buttons. */
export const AILAB_VOICE: boolean = false;
export interface Line { who: CharId; text: string }
/** The friend at the top of each mission. */
export const TELLER: Record<string, CharId> = { labels: 'glitch', exam: 'pocket', sky: 'pip', sort: 'loopa' };
export const storyLine = (m: Mission): Line => ({ who: TELLER[m.id] ?? 'vinc', text: m.story });
const hoot = (text: string): Line => ({ who: 'hoot', text });
export const ownLine: Line = { who: 'vinc', text: OWN_STORY };
export const askLine = (m: Mission) => hoot(m.check.ask);
export const whyLine = (m: Mission): Line => ({ who: 'vinc', text: m.check.why });
export const endLine = (m: Mission) => hoot(`Remember: ${m.idea} ${m.life} ${m.talk}`);
/** The help in the middle of a mission, in the order it appears. */
export function helpLines(m: Mission): Line[] {
  if (m.kind === 'label') return [hoot(m.first), hoot(m.fix)];
  if (m.kind === 'mix') return [hoot(m.easySay), hoot(`${m.problem} ${m.fix}`)];
  if (m.kind === 'line') return [hoot(m.easySay), hoot(m.tooLate), hoot(m.tooOften)];
  return [hoot(m.first), hoot(m.byColour), hoot(m.tooFew), hoot(m.tooMany), hoot(m.name)];
}
export const labLines = (m: Mission): Line[] => [storyLine(m), ...helpLines(m), askLine(m), whyLine(m), endLine(m)];
