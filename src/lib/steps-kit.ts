/** What the browser knows about a level's extra steps. Kept apart from the content so answers never reach the page. */
import type { Check } from '@/data/lessons';
import type { BlockRequire } from './blocks';
import type { ScriptCheck } from './vincscript';

export type StepLang = 'blocks' | 'script' | 'python';
export type Gem = 'predict' | 'order' | 'change';
export const GEMS: Gem[] = ['predict', 'order', 'change'];
export const GEM_INFO: Record<Gem, { icon: string; name: string; what: string }> = {
  predict: { icon: '🔮', name: 'Predict', what: 'Say what will happen before you run it.' },
  order: { icon: '🧱', name: 'Build', what: 'Put the mixed-up lines in order.' },
  change: { icon: '✏️', name: 'Change', what: 'Something is different now. Change your program.' }
};
export type PublicQuestion =
  | { id: string; kind: 'tap'; ask: string; lang: StepLang; map: string[]; code: string }
  | { id: string; kind: 'gap'; ask: string; lang: StepLang; map: string[]; code: string; options: string[] }
  | { id: string; kind: 'choice'; ask: string; lang: 'python'; code: string; options: string[] };
interface Rules { check?: Check; require?: BlockRequire | ScriptCheck['require'] }
export interface OrderStep extends Rules { lang: StepLang; maps: string[][]; pool: string[]; /** Lines in the finished program. */ count: number; /** Lines that do not belong. */ extra: number; given?: string }
export interface ChangeStep extends Rules { lang: StepLang; say: string; maps: string[][] }
export type GemState = Partial<Record<Gem, { solved: boolean; first: boolean }>>;
/** XP: a gem is worth 5. A prediction that was wrong still earns 2, because trying is how you learn. */
export const gemXp = (gem: Gem, first: boolean) => (gem === 'predict' && !first ? 2 : 5);
export const PRACTICE_XP = 10;

/** Block programs in Python words. Line n of one is line n of the other. */
export const blocksToPython = (text: string) => text.split('\n').map(l => '    '.repeat((l.length - l.trimStart().length) / 2) + l.trim()
  .replace(/^repeat (\d+):?$/, 'for i in range($1):').replace('turnLeft', 'turn_left').replace('turnRight', 'turn_right')).join('\n');
