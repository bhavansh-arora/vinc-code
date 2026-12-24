'use client';
import GameMaker from './GameMaker';
import LevelMaker from './LevelMaker';
import StoryMaker from './StoryMaker';
import type { MakerProps } from './parts';
import type { GameDraft, Kind, LevelData, StoryData, StudioData } from '@/lib/studio';

export default function MakerFor({ kind, ...p }: MakerProps<StudioData> & { kind: Kind }) {
  if (kind === 'level') return <LevelMaker {...p as MakerProps<LevelData>} />;
  if (kind === 'story') return <StoryMaker {...p as MakerProps<StoryData>} />;
  return <GameMaker {...p as MakerProps<GameDraft>} />;
}
