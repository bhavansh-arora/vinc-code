import type { CharId } from '@/lib/crew';
import type { BlockName, BlockRequire } from '@/lib/blocks';
import type { ScriptCheck } from '@/lib/vincscript';
import type { LessonType } from '@/lib/playcore';
import type { Check } from '@/data/lessons';
import type { BridgeMode } from '@/data/bridge';
import type { Gem, GemState, PublicQuestion } from '@/lib/steps-kit';

export type TrackId = 'junior' | 'bridge' | 'adventure' | 'python';
export interface MapLevel { id: string; n: number; title: string; boss?: boolean; debug?: boolean }
export interface MapChapter { key: string; track: TrackId; title: string; idea: string; tutor: CharId; theme: string; levels: MapLevel[]; grade?: number }
export interface GameUser { name: string; role: string; brand?: import('@/lib/brand').GameBrand | null }

interface Base {
  id: string; track: TrackId; title: string; tutor: CharId; theme: string;
  chapterKey: string; chapterTitle: string; chapterNo: number; levelNo: number; levelCount: number;
  next: string | null; par: number; xpType: LessonType;
  /** This track's chapters, to work out locks for players who are not logged in. */
  trackChapters: { key: string; levels: string[] }[];
  hints: string[]; maps: string[][]; starter: string;
  /** Only sent to staff (teacher preview). */
  solution?: string;
  boss?: boolean; debug?: boolean;
  /** The extra steps: which ones this level has, which are won, and the question asked before coding. */
  gems: Gem[]; gemState: GemState; predict: PublicQuestion | null;
}
export type GameLevel =
  | (Base & { kind: 'junior'; intro: string; task: string; palette: BlockName[]; require?: BlockRequire })
  | (Base & { kind: 'bridge'; say: string; goal: string; mode: BridgeMode; require?: ScriptCheck['require']; pictures?: string[]; tiles?: string[]; blanks?: { code: string; choices: string[][] } })
  | (Base & { kind: 'adventure'; say: string; goal: string; chapter: number; require?: ScriptCheck['require'] })
  | (Base & { kind: 'python'; intro: string; explain: string[]; example?: { code: string; note?: string }; task: string; check: Check; grade: number; free: true });
