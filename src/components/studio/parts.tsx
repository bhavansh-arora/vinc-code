'use client';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import CrewArt from '@/components/CrewArt';
import GameTop from '@/components/play/GameTop';
import { sfx } from '@/components/play/fx';
import type { GameUser } from '@/components/play/types';
import { crewMember, type CharId } from '@/lib/crew';
import { CHARS, KIND_ICON, KIND_NAME, THEMES, notReady, type Kind, type StudioData } from '@/lib/studio';
import { sendAction } from '@/app/studio/actions';

export interface Draft<T> { id: number | null; title: string; data: T }
export interface MakerProps<T> { start: Draft<T>; user: GameUser; grade: number; demo: boolean; feedback: string | null; live: boolean; remixOf: string | null; /** The account: AIs kept on this computer belong to it. */ owner: number; /** A kept AI to start a game with. */ ai?: number }
type SaveState = 'new' | 'saving' | 'saved' | 'dirty' | 'demo' | 'error';

/** Keeps a creation in step with the server: it saves by itself a moment after every change. */
export function useDraft<T extends StudioData>(kind: Kind, start: Draft<T>, demo: boolean) {
  const [title, setTitle] = useState(start.title), [data, setData] = useState<T>(start.data);
  const [state, setState] = useState<SaveState>(demo ? 'demo' : start.id ? 'saved' : 'new'), [error, setError] = useState<string | null>(null);
  const here = useRef(true), id = useRef(start.id), latest = useRef({ title, data }), dirty = useRef(false), busy = useRef<Promise<boolean> | null>(null), timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  latest.current = { title, data };

  const push = useCallback(async (keepalive = false): Promise<boolean> => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    if (demo) return false;
    if (busy.current) { await busy.current; }
    if (!dirty.current && id.current) return true;
    dirty.current = false; setState('saving');
    const run = (async () => {
      try {
        const r = await fetch('/api/studio/save', { method: 'POST', keepalive, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: id.current, kind, ...latest.current }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) { dirty.current = true; setError(j.error ?? 'We could not save. Check your internet.'); setState('error'); return false; }
        if (!id.current && j.id) { id.current = j.id; if (here.current) window.history.replaceState(null, '', `/studio/${j.id}/edit`); }
        setError(null); setState(dirty.current ? 'dirty' : 'saved'); return true;
      } catch { dirty.current = true; setError('We could not save. Check your internet.'); setState('error'); return false; }
    })();
    busy.current = run;
    const ok = await run; if (busy.current === run) busy.current = null;
    return ok;
  }, [demo, kind]);

  const touched = useCallback(() => {
    if (demo) return;
    dirty.current = true; setState('dirty');
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => { void push(); }, 1200);
  }, [demo, push]);
  const change = useCallback((patch: Partial<T> | ((d: T) => T)) => { setData(d => (typeof patch === 'function' ? patch(d) : { ...d, ...patch })); touched(); }, [touched]);
  const rename = useCallback((t: string) => { setTitle(t.slice(0, 40)); touched(); }, [touched]);

  useEffect(() => {
    here.current = true;
    const hide = () => { if (document.visibilityState === 'hidden' && dirty.current) void push(true); };
    const leave = (e: BeforeUnloadEvent) => { if (dirty.current) e.preventDefault(); };
    document.addEventListener('visibilitychange', hide); window.addEventListener('beforeunload', leave);
    return () => { document.removeEventListener('visibilitychange', hide); window.removeEventListener('beforeunload', leave); here.current = false; if (dirty.current) void push(true); };
  }, [push]);
  return { id, title, data, state, error, change, rename, push };
}

const SAVE_WORD: Record<SaveState, string> = { new: 'Saves by itself', saving: 'Saving…', saved: 'Saved ✓', dirty: 'Saving…', demo: 'Demo: not saved', error: 'Not saved' };

const never = () => () => {};
/**
 * The page is drawn before its program has arrived. Until then no button works, and a quick click would simply be lost.
 * So `off` holds everything back, and `word` says "Getting ready…" when that takes longer than a moment.
 */
export function useReady() {
  const ready = useSyncExternalStore(never, () => true, () => false);
  return { off: !ready, word: !ready && <p className="st-ready" role="status">Getting ready…</p> };
}

/** The frame of every maker: name, the three steps, and the sharing step. */
export function Maker<T extends StudioData>({ kind, d, props, steps, step, setStep, theme, children }: {
  kind: Kind; d: ReturnType<typeof useDraft<T>>; props: MakerProps<T>; steps: [string, string]; step: 0 | 1 | 2; setStep: (n: 0 | 1 | 2) => void; theme: string; children: React.ReactNode;
}) {
  const { off, word } = useReady(), go = (n: 0 | 1 | 2) => { sfx('click'); setStep(n); if (n) void d.push(); };
  return (
    <div className={'gm st gm-theme-' + theme}>
      <GameTop user={props.user} back={{ href: '/studio', label: 'Studio' }}><span className="gm-badge">{KIND_ICON[kind]} {KIND_NAME[kind]}</span></GameTop>
      {word}
      <div inert={off} style={{ display: 'contents' }}><div className="st-bar">
        <label className="st-name"><span className="sr-only">Name of your {KIND_NAME[kind].toLowerCase()}</span><input value={d.title} maxLength={40} placeholder={`Name your ${KIND_NAME[kind].toLowerCase()}`} onChange={e => d.rename(e.target.value)} /></label>
        <div className="st-steps" role="tablist" aria-label="Steps">
          {[...steps, 'Share'].map((s, i) => <button key={s} type="button" role="tab" aria-selected={step === i} className={step === i ? 'on' : ''} onClick={() => go(i as 0 | 1 | 2)}><i>{i + 1}</i> {s}</button>)}
        </div>
        <span className={'st-save ' + d.state} role="status">{SAVE_WORD[d.state]}</span>
      </div>
      {d.error && <div className="st-note bad" role="alert">{d.error}</div>}
      {props.feedback && step === 0 && <div className="st-note"><b>Your teacher says:</b> {props.feedback}</div>}
      {props.remixOf && step === 0 && !props.feedback && <div className="st-note">This started as {props.remixOf}’s {KIND_NAME[kind].toLowerCase()}. Change it and make it your own!</div>}
      {step === 2 ? <Share kind={kind} d={d} live={props.live} demo={props.demo} onFix={() => go(0)} /> : children}</div>
    </div>
  );
}

function Share<T extends StudioData>({ kind, d, live, demo, onFix }: { kind: Kind; d: ReturnType<typeof useDraft<T>>; live: boolean; demo: boolean; onFix: () => void }) {
  const todo = notReady(kind, d.title, d.data), name = KIND_NAME[kind].toLowerCase();
  const router = useRouter(), [res, setRes] = useState<{ ok?: string; error?: string }>({}), [wait, start] = useTransition();
  const send = () => start(async () => {
    if (demo) return setRes({ error: 'This is the shared demo account, so nothing can be sent. A real student presses this and the teacher gets it.' });
    if (!(await d.push()) || !d.id.current) return setRes({ error: 'We could not save your work. Try again.' });
    const f = new FormData(); f.set('id', String(d.id.current));
    const r = await sendAction({}, f); setRes(r); if (r.ok) { sfx('win'); router.push(`/studio/${d.id.current}`); }
  });
  return (
    <div className="st-share">
      <section className="st-card">
        <CrewArt id={res.ok ? 'vinc' : todo.length ? 'pip' : 'loopa'} className="st-share-art" label="" />
        {res.ok ? (<><h2>Sent to your teacher!</h2><p>Your class can play it as soon as your teacher says yes.</p></>)
          : todo.length ? (<><h2>Almost there!</h2><p>Do this first:</p><ul className="st-todo">{todo.map(t => <li key={t}>{t}</li>)}</ul><button type="button" className="gm-bigbtn" onClick={onFix}>Keep making</button></>)
            : (<><h2>{live ? 'Share your new version' : `Share your ${name} with your class`}</h2>
              <p>Your teacher looks at it first. {live ? 'Your class keeps the old version until then.' : 'Then everyone in your class can play it.'}</p>
              <p className="st-safe">🛡️ Did you check? No phone numbers, addresses or passwords, and only kind words.</p>
              <button type="button" className="gm-bigbtn" onClick={send} disabled={wait}>{wait ? 'Sending…' : 'Send to my teacher'}</button></>)}
        {res.error && <p className="st-err" role="alert">{res.error}</p>}
      </section>
    </div>
  );
}

export function ThemePicker({ value, onChange, label = 'World' }: { value: string; onChange: (t: string) => void; label?: string }) {
  return (
    <fieldset className="st-field"><legend>{label}</legend>
      <div className="st-themes">{THEMES.map(t => <button key={t.id} type="button" className={'st-theme gm-theme-' + t.id + (value === t.id ? ' on' : '')} aria-pressed={value === t.id} onClick={() => { sfx('click'); onChange(t.id); }}><span>{t.name}</span></button>)}</div>
    </fieldset>
  );
}
export function CharPicker({ value, onChange, label }: { value: CharId | null; onChange: (c: CharId) => void; label: string }) {
  return (
    <fieldset className="st-field"><legend>{label}</legend>
      <div className="st-chars">{CHARS.map(c => <button key={c} type="button" className={value === c ? 'on' : ''} aria-pressed={value === c} aria-label={crewMember(c).name} title={crewMember(c).name} onClick={() => { sfx('pop'); onChange(c); }}><CrewArt id={c} still label="" /></button>)}</div>
    </fieldset>
  );
}
export function TextField({ label, value, max, placeholder, onChange, rows = 2 }: { label: string; value: string; max: number; placeholder?: string; onChange: (v: string) => void; rows?: number }) {
  return (
    <label className="st-field st-text"><span>{label}</span>
      <textarea rows={rows} value={value} maxLength={max} placeholder={placeholder} onChange={e => onChange(e.target.value.replace(/\n/g, ' '))} />
      <small>{value.length} of {max}</small>
    </label>
  );
}
export function Choice<T extends string | number>({ label, value, options, onChange }: { label: string; value: T; options: { id: T; name: string }[]; onChange: (v: T) => void }) {
  return <label className="st-field st-select"><span>{label}</span><select value={value} onChange={e => { const o = options.find(x => String(x.id) === e.target.value); if (o) onChange(o.id); }}>{options.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}</select></label>;
}

/** Tools for painting a map, and the map itself. Click, drag or use the keyboard (Tab and Enter). */
export function PaintGrid({ map, draw, onPaint, label, className = '' }: { map: string[]; draw: (ch: string, r: number, c: number) => React.ReactNode; onPaint: (r: number, c: number, first: boolean) => void; label: (ch: string) => string; className?: string }) {
  const on = useRef(false), lastCell = useRef('');
  useEffect(() => { const up = () => { on.current = false; }; window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); return () => { window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); }; }, []);
  const hit = (x: number, y: number, first: boolean) => {
    const el = (document.elementFromPoint(x, y) as HTMLElement | null)?.closest<HTMLElement>('[data-cell]'); if (!el) return;
    if (!first && el.dataset.cell === lastCell.current) return;
    lastCell.current = el.dataset.cell!;
    const [r, c] = el.dataset.cell!.split(',').map(Number); onPaint(r, c, first);
  };
  return (
    <div className={'st-grid ' + className} style={{ ['--cols' as string]: map[0].length, ['--rows' as string]: map.length }} role="group" aria-label="Map: choose a tool, then tap a square"
      onPointerDown={e => { if (e.button > 0) return; on.current = true; (e.target as HTMLElement).releasePointerCapture?.(e.pointerId); hit(e.clientX, e.clientY, true); }} onPointerMove={e => { if (on.current) hit(e.clientX, e.clientY, false); }}>
      {map.map((row, r) => [...row].map((ch, c) => <button key={r + ',' + c} type="button" data-cell={r + ',' + c} className={'st-cell' + ((r + c) % 2 ? ' odd' : '')} aria-label={`Row ${r + 1}, square ${c + 1}: ${label(ch)}`} onClick={e => { if (e.detail === 0) onPaint(r, c, true); }}>{draw(ch, r, c)}</button>))}
    </div>
  );
}
export const setCell = (map: string[], r: number, c: number, ch: string) => map.map((row, i) => (i === r ? row.slice(0, c) + ch + row.slice(c + 1) : row));
