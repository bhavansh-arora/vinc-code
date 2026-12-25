/**
 * Natural recorded voices. Fixed lines (stories, level intros, tasks, hints, common results) are pre-recorded with
 * ElevenLabs voices with Indian English accents, one voice per character, into public/voice/<key>.mp3
 * (`npm run voice`, see README: Recorded voices). The browser looks a line up by its key; lines that were not
 * recorded fall back to the device's best voice (Indian English first).
 * Shared by the browser (src/components/play/fx.ts) and the recording script (scripts/voice-lines.mts).
 */
import type { CharId } from './crew';

export type Speaker = CharId | 'narrator';
/** ElevenLabs voice (id and name) for each speaker, and the delivery tag the line is read with. */
export const VOICES: Record<Speaker, { voice: string; name: string; tag: string }> = {
  narrator: { voice: 'cyIsGcCxPto3FLvoNGJK', name: 'Rida M', tag: '[warmly]' },
  vinc: { voice: 'zlvqxeu0WzePzGSt6rzn', name: 'Monu N', tag: '[cheerful]' },
  glitch: { voice: 'txr788pXFXPLmGDWSPwy', name: 'Rhea', tag: '[mischievously]' },
  pip: { voice: 'UIwHxnSIIlakEN6rHQYk', name: 'Asha', tag: '[excited]' },
  loopa: { voice: 'XwBDVMuG0b0ApxhJ66q3', name: 'Vidhita', tag: '[gently]' },
  hoot: { voice: '2Pn556wLX4SxlaY4Bp5S', name: 'Vedant', tag: '[wise]' },
  pocket: { voice: 'kXIxaE4wSu3W6QaHHDBV', name: 'Pavan M', tag: '[energetic]' },
  tadka: { voice: 'E0MUTOIAkEIraSJfpOPI', name: 'Devrath', tag: '[jolly]' },
  nova: { voice: 'MADHJavmdoPvOF2eVym1', name: 'Alina', tag: '[confident]' }
};
/** The text-to-speech model the clips are recorded with. */
export const VOICE_MODEL = 'eleven_v4';

/** What is actually said: code marks removed, so `turn_left()` is read as "turn left". */
export function speechText(t: string) {
  return t.replace(/`/g, '').replace(/_/g, ' ').replace(/\(\)/g, '').replace(/\(([^)]*)\)/g, ' $1').replace(/\s+/g, ' ').trim();
}

/** A short, stable key for a line in a speaker's voice (FNV-1a). */
export function voiceKey(text: string, who: Speaker = 'narrator') {
  const s = VOICES[who].voice + '|' + speechText(text);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(36);
}

/** Code Bridge lines are recorded. If this is false they are left out of the recording list and those levels stay silent. */
export const BRIDGE_VOICE: boolean = true;
/** The 16 Code Bridge hints are recorded too. If this is false they are left out of the list and are only written. */
export const BRIDGE_HINT_VOICE: boolean = true;
/** Classes whose Think Lab puzzles have been recorded. Add a class here, then run `npm run voice` (it uses ElevenLabs credits). */
export const PUZZLE_VOICE_GRADES: number[] = [3, 4];
/** The friend who reads puzzles of each thinking skill. */
export const PUZZLE_VOICE = { abstract: 'hoot', pattern: 'loopa', decompose: 'pocket', algorithm: 'pip' } as const;

/** Win cheers (spoken as "<cheer> <n> stars!"). */
export const WIN_CHEERS = ['Brilliant!', 'You did it!', 'Super coder!', 'Amazing!', 'Fantastic!'];
export const winLine = (cheer: string, stars: number) => `${cheer} ${stars} ${stars === 1 ? 'star' : 'stars'}!`;
