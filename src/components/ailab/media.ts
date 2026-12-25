'use client';
/** Camera, microphone and drawing board for a student's own AI: used in the AI Lab and in Vinc Studio games. Nothing is sent. */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { OwnMode } from '@/lib/ailab/keep';
import { pictureFeatures, SIDE } from '@/lib/ailab/picture';

/** Fits any picture into a square, and gives back the numbers and a small preview. */
export function look(src: CanvasImageSource, w: number, h: number): { x: Float32Array; img: string } {
  const c = document.createElement('canvas'), x = glance(src, w, h, c);
  return { x, img: c.toDataURL('image/jpeg', 0.8) };
}
/** Only the numbers, for looking many times a second. */
export function glance(src: CanvasImageSource, w: number, h: number, c: HTMLCanvasElement): Float32Array {
  const s = Math.min(w, h); if (c.width !== 96) c.width = 96; if (c.height !== 96) c.height = 96;
  const g = c.getContext('2d', { willReadFrequently: true })!; g.imageSmoothingQuality = 'high'; g.drawImage(src, (w - s) / 2, (h - s) / 2, s, s, 0, 0, 96, 96);
  const d = g.getImageData(0, 0, 96, 96).data, px = new Float32Array(SIDE * SIDE * 3);
  for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) for (let k = 0; k < 3; k++) px[(Math.floor(y / 3) * SIDE + Math.floor(x / 3)) * 3 + k] += d[(y * 96 + x) * 4 + k] / 255 / 9;
  return pictureFeatures(px);
}

/** Opens the camera or the microphone. When it does not work, `words` says why and what to do. `front` asks for the camera that looks at the person. */
export async function openMedia(mode: OwnMode, front = false): Promise<{ stream: MediaStream } | { words: string }> {
  const ear = mode === 'sound';
  if (!navigator.mediaDevices?.getUserMedia) return { words: `This browser does not give web pages a ${ear ? 'microphone' : 'camera'}.` };
  try { return { stream: await navigator.mediaDevices.getUserMedia(ear ? { audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } } : { video: { width: { ideal: 480 }, height: { ideal: 480 }, facingMode: front ? 'user' : 'environment' } }) }; }
  catch (e) {
    const n = (e as Error).name, it = ear ? 'microphone' : 'camera';
    return { words: n === 'NotAllowedError' ? `The ${it} is blocked in this browser.` : n === 'NotFoundError' ? `There is no ${it} on this computer.` : `The ${it} did not start. Another program may be using it.` };
  }
}

/**
 * Can this computer use its camera and microphone? Asks the browser without opening anything. When the browser does not
 * tell, the answer is yes: then the button is there, and trying it shows the other ways.
 */
export function useDevices(): Record<OwnMode, boolean> {
  const [has, setHas] = useState<Record<OwnMode, boolean>>({ camera: true, draw: true, sound: true });
  useEffect(() => {
    let on = true; const m = navigator.mediaDevices;
    const no = async (name: string) => { try { return (await navigator.permissions.query({ name: name as PermissionName })).state === 'denied'; } catch { return false; } };
    const check = async () => {
      if (!m?.getUserMedia) { setHas({ camera: false, draw: true, sound: false }); return; }
      try { const [l, a, b] = await Promise.all([m.enumerateDevices(), no('camera'), no('microphone')]); if (on) setHas({ camera: !a && l.some(d => d.kind === 'videoinput'), draw: true, sound: !b && l.some(d => d.kind === 'audioinput') }); } catch { /* it does not tell */ }
    };
    void check(); m?.addEventListener?.('devicechange', check); return () => { on = false; m?.removeEventListener?.('devicechange', check); };
  }, []);
  return has;
}

/**
 * The browser fixes at page load whether a page may use the camera and microphone. A page of the site that was opened
 * without them, and then led here, has to be loaded once more. Gives false when it did that.
 */
export function mediaAllowed(): boolean {
  const d = document as unknown as Record<'permissionsPolicy' | 'featurePolicy', { allowsFeature?: (f: string) => boolean } | undefined>, p = d.permissionsPolicy ?? d.featurePolicy;
  if (!p?.allowsFeature || p.allowsFeature('camera')) return true;
  try { const last = Number(sessionStorage.getItem('vinc-media') ?? 0); if (Date.now() - last < 15000) return true; sessionStorage.setItem('vinc-media', String(Date.now())); } catch { return true; }
  location.reload(); return false;
}

/** A white drawing board, 280 by 280. Spread `board` on a canvas. */
export function usePad(on?: { down?: () => void; up?: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null), pen = useRef<[number, number] | null>(null), [ink, setInk] = useState(false), calls = useRef(on); calls.current = on;
  const wipe = useCallback(() => { const c = ref.current?.getContext('2d'); if (c) { c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, 280, 280); } setInk(false); }, []);
  const at = (e: React.PointerEvent): [number, number] => { const r = ref.current!.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 280, (e.clientY - r.top) / r.height * 280]; };
  const stroke = (e: React.PointerEvent) => { if (!pen.current) return; const c = ref.current!.getContext('2d')!, p = at(e); c.strokeStyle = '#2B1A10'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.moveTo(...pen.current); c.lineTo(p[0] + 0.01, p[1]); c.stroke(); pen.current = p; setInk(true); };
  const lift = () => { if (!pen.current) return; pen.current = null; calls.current?.up?.(); };
  const board = { ref, width: 280, height: 280, className: 'al-pad', role: 'img', 'aria-label': 'Drawing board. Draw with your finger or the mouse.',
    onPointerDown: (e: React.PointerEvent<HTMLCanvasElement>) => { e.currentTarget.setPointerCapture(e.pointerId); pen.current = at(e); calls.current?.down?.(); stroke(e); }, onPointerMove: stroke, onPointerUp: lift, onPointerCancel: lift };
  return { board, ink, wipe, drawn: () => look(ref.current!, 280, 280) };
}
