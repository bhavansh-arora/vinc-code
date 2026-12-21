/**
 * Records the game's lines with ElevenLabs voices (Indian English, one voice per character, see src/lib/voice.ts)
 * into public/voice/<key>.mp3. Only new or changed lines are recorded (each recording uses ElevenLabs credits);
 * files for lines that no longer exist are removed and manifest.json is rewritten.
 *
 *   ELEVENLABS_API_KEY=... npm run voice        (ffmpeg must be on the PATH)
 *
 * Input: the JSON written by scripts/voice-lines.mts ({ key, text, say, voice, tag, who }[]).
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const MODEL = 'eleven_v4'; // keep in step with VOICE_MODEL in src/lib/voice.ts
const root = path.join(import.meta.dirname, '..', 'public', 'voice');
const lines = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const key = process.env.ELEVENLABS_API_KEY;
fs.mkdirSync(root, { recursive: true });

const todo = lines.filter(l => !fs.existsSync(path.join(root, l.key + '.mp3')));
if (todo.length && !key) {
  console.error(`${todo.length} lines need recording: set ELEVENLABS_API_KEY (elevenlabs.io > Developers > API keys).`);
  process.exit(1);
}
const chars = todo.reduce((n, l) => n + l.tag.length + 1 + l.say.length, 0);
if (todo.length) console.log(`Recording ${todo.length} lines (${chars} characters)…`);

async function record(l) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${l.voice}?output_format=mp3_44100_128`, {
      method: 'POST',
      headers: { 'xi-api-key': key, 'content-type': 'application/json', accept: 'audio/mpeg' },
      body: JSON.stringify({ text: `${l.tag} ${l.say}`, model_id: MODEL })
    });
    if (res.ok) return Buffer.from(await res.arrayBuffer());
    // 429 = too many requests at once: wait and try again. Anything else is a real error (key, credits, voice).
    if (res.status !== 429 || attempt >= 5) throw new Error(`${l.who} "${l.text.slice(0, 40)}": ${res.status} ${await res.text()}`);
    await new Promise(r => setTimeout(r, 2000 * attempt));
  }
}

function encode(mp3, out) {
  const tmp = path.join(os.tmpdir(), `vinc-voice-${process.pid}.mp3`);
  fs.writeFileSync(tmp, mp3);
  const dur = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', tmp]).toString()) || 0;
  // mono speech MP3, evenly loud across all characters, with a short fade so clips never click
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', tmp, '-af', `loudnorm=I=-17:TP=-1.5,afade=t=out:st=${Math.max(0, dur - 0.08).toFixed(2)}:d=0.08`,
    '-ac', '1', '-ar', '32000', '-b:a', '48k', out]);
  fs.rmSync(tmp);
}

let made = 0;
const queue = [...todo];
await Promise.all(Array.from({ length: 3 }, async () => {
  for (let l; (l = queue.shift());) {
    encode(await record(l), path.join(root, l.key + '.mp3'));
    if (++made % 20 === 0) console.log(`${made}/${todo.length}`);
  }
}));

const keep = new Set(lines.map(l => l.key));
for (const f of fs.readdirSync(root)) if (f.endsWith('.mp3') && !keep.has(f.slice(0, -4))) fs.rmSync(path.join(root, f));
fs.writeFileSync(path.join(root, 'manifest.json'), JSON.stringify([...keep].sort()));
console.log(`${made} new clips, ${keep.size} in total`);
