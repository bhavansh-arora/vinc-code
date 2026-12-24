'use client';
/** The gems of a level: the predict card before coding, the gem buttons, and the "Go deeper" window after solving it. */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { BlockName } from '@/lib/blocks';
import type { CharId } from '@/lib/crew';
import CrewArt from '@/components/CrewArt';
import { GEM_INFO, type ChangeStep, type Gem, type GemState, type OrderStep, type PublicQuestion } from '@/lib/steps-kit';
import { sfx } from '@/components/play/fx';
import '@/app/steps.css';
import ChangePad from './ChangePad';
import OrderPad from './OrderPad';
import QuestionCard from './QuestionCard';
import { sendStep } from './runStep';

/* ---------------- gems, kept in this browser for guests ---------------- */
const KEY = 'vinc-gems';
function localGems(): Record<string, GemState> { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } }
export function useGems(levelId: string, server: GemState, isGuest: boolean) {
  const [state, setState] = useState<GemState>(server);
  useEffect(() => { if (isGuest) setState(localGems()[levelId] ?? {}); }, [levelId, isGuest]);
  const win = useCallback((gem: Gem, first: boolean) => setState(s => {
    if (s[gem]?.solved) return s;
    const next = { ...s, [gem]: { solved: true, first } };
    if (isGuest) try { localStorage.setItem(KEY, JSON.stringify({ ...localGems(), [levelId]: next })); } catch { /* private window */ }
    return next;
  }), [levelId, isGuest]);
  return { state, win };
}
export const gemCount = (s: GemState) => Object.values(s).filter(x => x.solved).length;

/** Small button in the top bar of a solved level. */
export function GemButton({ gems, state, onOpen }: { gems: Gem[]; state: GemState; onOpen: () => void }) {
  return <button type="button" className="dl-gembtn" onClick={() => { sfx('pop'); onOpen(); }} aria-label={`Go deeper: ${gemCount(state)} of ${gems.length} gems`}>💎 {gemCount(state)}/{gems.length}</button>;
}
/** The invitation on the win screen. */
export function DeeperInvite({ gems, state, onOpen }: { gems: Gem[]; state: GemState; onOpen: () => void }) {
  const left = gems.filter(g => !state[g]?.solved);
  return (
    <button type="button" className="dl-invite" onClick={() => { sfx('pop'); onOpen(); }}>
      <span className="dl-gemrow" aria-hidden="true">{gems.map(g => <i key={g} className={state[g]?.solved ? 'on' : ''}>{GEM_INFO[g].icon}</i>)}</span>
      <span><b>{left.length ? 'Go deeper' : 'All gems won!'}</b><small>{left.length ? `${left.length} ${left.length === 1 ? 'gem' : 'gems'} to win here` : 'Play them again any time'}</small></span>
    </button>
  );
}

/** Asked before the student codes. It can always be skipped. */
export function PredictCard({ levelId, q, tutor, onDone, onGem }: { levelId: string; q: PublicQuestion; tutor: CharId; onDone: () => void; onGem: (first: boolean) => void }) {
  useEffect(() => { const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onDone(); }; window.addEventListener('keydown', esc); return () => window.removeEventListener('keydown', esc); }, [onDone]);
  return (
    <div className="gm-veil dl-veil">
      <div className="dl-card" role="dialog" aria-modal="true" aria-label="Predict first">
        <header className="dl-head"><CrewArt id={tutor} className="dl-tutor" label="" /><div><span className="gm-kicker">🔮 Predict first</span><h2>{q.kind === 'choice' ? 'Be the computer!' : 'Read the program in your head'}</h2></div>
          <button type="button" className="dl-link" onClick={onDone}>Skip</button></header>
        <QuestionCard q={q} tutor={tutor} autoFocus button="Now I code ▶" onDone={onDone} ask={async answer => {
          const r = await sendStep({ id: levelId, step: 'predict', answer }); if (!r || r.answer === undefined) return null;
          onGem(r.right); return { right: r.right, answer: r.answer, why: r.why ?? '' };
        }} />
      </div>
    </div>
  );
}

interface Data { predict: PublicQuestion; order: OrderStep | null; change: ChangeStep | null }
export default function Deeper({ levelId, title, gems, state, tutor, code, palette, onGem, onClose }: {
  levelId: string; title: string; gems: Gem[]; state: GemState; tutor: CharId; /** The student's own working program. */ code: string; palette?: BlockName[]; onGem: (g: Gem, first: boolean) => void; onClose: () => void;
}) {
  const [data, setData] = useState<Data | null>(null), [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<Gem>(() => gems.find(g => g !== 'predict' && !state[g]?.solved) ?? gems.find(g => !state[g]?.solved) ?? gems[0]);
  const [won, setWon] = useState<{ gem: Gem; xp: number } | null>(null), [round, setRound] = useState(0), tries = useRef(0);
  const load = useCallback(() => {
    setError(null);
    fetch(`/api/play/steps?id=${encodeURIComponent(levelId)}`).then(async r => { const j = await r.json(); if (r.ok) setData(j); else setError(j.error ?? 'This could not be loaded.'); }).catch(() => setError('This could not be loaded. Look at your internet connection.'));
  }, [levelId]);
  useEffect(load, [load]);
  useEffect(() => { const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', esc); return () => window.removeEventListener('keydown', esc); }, [onClose]);
  const open = (g: Gem) => { setTab(g); setWon(null); setRound(r => r + 1); tries.current = 0; sfx('click'); };
  async function tried(gem: Gem, c: string, passed: boolean, helped = false) {
    tries.current++;
    const r = await sendStep({ id: levelId, step: gem, code: c, passed, helped });
    if (passed && r && !r.right) return;
    if (passed) { onGem(gem, tries.current === 1 && !helped); setWon({ gem, xp: r?.xp ?? 0 }); }
  }
  // The next gem still to win: first the ones after this one, then the ones before it.
  const at = gems.indexOf(tab), nextGem = [...gems.slice(at + 1), ...gems.slice(0, at)].find(g => !state[g]?.solved);
  return (
    <div className="gm-veil dl-veil">
      <div className="dl-card wide" role="dialog" aria-modal="true" aria-labelledby="dl-t">
        <header className="dl-head"><CrewArt id={tutor} className="dl-tutor" label="" /><div><span className="gm-kicker">Go deeper</span><h2 id="dl-t">{title}</h2></div>
          <button type="button" className="gm-x" onClick={onClose} aria-label="Close">✕</button></header>
        <div className="dl-tabs" role="tablist" aria-label="Gems">
          {gems.map(g => <button key={g} type="button" role="tab" aria-selected={tab === g} className={(tab === g ? 'on' : '') + (state[g]?.solved ? ' won' : '')} onClick={() => open(g)}><span aria-hidden="true">{GEM_INFO[g].icon}</span> {GEM_INFO[g].name}{state[g]?.solved && <em aria-label="won"> ✓</em>}</button>)}
        </div>
        {!won && <p className="dl-what">{GEM_INFO[tab].what}</p>}
        <div className="dl-body" key={tab + round}>
          {error ? <div className="dl-foot"><p className="dl-warn">{error}</p><button type="button" className="gm-bigbtn small" onClick={load}>Try again</button></div>
            : !data ? <p className="dl-small" role="status">Loading…</p>
            : tab === 'predict' ? <QuestionCard q={data.predict} tutor={tutor} button={nextGem ? `Next: ${GEM_INFO[nextGem].name}` : 'Done'} onDone={() => (nextGem ? open(nextGem) : onClose())} ask={async answer => {
              const r = await sendStep({ id: levelId, step: 'predict', answer }); if (!r || r.answer === undefined) return null;
              onGem('predict', r.right); return { right: r.right, answer: r.answer, why: r.why ?? '' };
            }} />
            : tab === 'order' && data.order ? <OrderPad step={data.order} onTry={(c, ok) => tried('order', c, ok)} />
            : tab === 'change' && data.change ? <ChangePad id={levelId} step={data.change} start={code} palette={palette} onTry={(c, ok, helped) => tried('change', c, ok, helped)} /> : null}
        </div>
        {won && <div className="dl-won" role="status"><span aria-hidden="true">💎</span><p><b>Gem won!</b>{won.xp > 0 ? ` +${won.xp} XP` : ''}</p>
          <button type="button" className="gm-bigbtn small" autoFocus onClick={() => (nextGem ? open(nextGem) : onClose())}>{nextGem ? `Next: ${GEM_INFO[nextGem].name}` : 'Done'}</button></div>}
      </div>
    </div>
  );
}
