'use client';
import { useMemo, useRef, useState } from 'react';
import CrewArt from '@/components/CrewArt';
import { PROPS } from '@/components/play/Cutscene';
import { sfx } from '@/components/play/fx';
import { crewMember } from '@/lib/crew';
import { MAX_FOES, MAX_RULES, SLOTS, replay, type Do, type Foe, type ItemId, type Rule, type When } from '@/lib/gamekit';
import { DOS, ITEMS, MOVE_LIST, NUMBERED, WHENS, type GameDraft } from '@/lib/studio';
import GameRun, { Door, type GameEnd } from './GameRun';
import { CharPicker, Choice, Maker, PaintGrid, TextField, ThemePicker, setCell, useDraft, type MakerProps } from './parts';

type Tool = '#' | '*' | 'H' | 'D' | 'a' | 'b' | 'c' | '.';
type Tab = 'map' | 'cast' | 'rules';

export function whenText(w: When, g: GameDraft): string {
  const hero = crewMember(g.hero).name, item = ITEMS.find(i => i.id === g.item)!, i = SLOTS.indexOf(w as 'a');
  if (i >= 0) return g.foes[i] ? `${hero} touches ${crewMember(g.foes[i].who).name}${g.foes.filter(f => f.who === g.foes[i].who).length > 1 ? ' ' + (i + 1) : ''}` : 'someone who left';
  return { item: `${hero} collects ${item.one}`, allitems: `all the ${item.many} are collected`, door: `${hero} goes through the door`, score: 'the score reaches', time: 'the time is up' }[w as 'item'];
}
export const doText = (d: Do) => ({ points: 'add points', minus: 'take away points', hurt: 'lose a life and go back to the start', life: 'win an extra life', home: 'go back to the start', gone: 'that character disappears', seconds: 'add seconds', open: 'open the door', say: 'say something', win: 'win the game!', lose: 'the game is over' })[d];
export const ruleText = (r: Rule, g: GameDraft) => `When ${whenText(r.when, g)}${r.when === 'score' ? ' ' + r.at : ''}: ${r.do === 'points' ? `add ${r.n} points` : r.do === 'minus' ? `take away ${r.n} points` : r.do === 'seconds' ? `add ${r.n} seconds` : r.do === 'say' ? `say “${r.text}”` : doText(r.do)}`;

export default function GameMaker(props: MakerProps<GameDraft>) {
  const d = useDraft('game', props.start, props.demo), { data: g, change } = d;
  const [step, setStep] = useState<0 | 1 | 2>(0), [tab, setTab] = useState<Tab>('map'), [tool, setTool] = useState<Tool>('#'), [end, setEnd] = useState<GameEnd | null>(null), [round, setRound] = useState(0);
  const rubbing = useRef(false), text = g.map.join('');
  const proven = useMemo(() => !!g.win && replay(g, g.win).won, [g]);
  const foeAt = (t: string) => g.foes['abc'.indexOf(t)] as Foe | undefined;
  const tools: { id: Tool; name: string; art: React.ReactNode }[] = [
    { id: '#', name: 'Wall', art: <span className={'sg-tile wall demo w-' + g.theme} /> }, { id: '*', name: 'Collect', art: PROPS[g.item]() }, { id: 'H', name: 'Hero', art: <CrewArt id={g.hero} still label="" /> }, { id: 'D', name: 'Door', art: <Door open={false} /> },
    ...g.foes.map((f, i) => ({ id: 'abc'[i] as Tool, name: crewMember(f.who).name, art: <CrewArt id={f.who} still label="" /> })), { id: '.', name: 'Rubber', art: '🧽' }];
  const paint = (r: number, c: number, first: boolean) => {
    if (first) { rubbing.current = tool === '.' || (g.map[r][c] === tool && tool !== 'H'); sfx('drop'); }
    change(x => {
      if (x.map[r][c] === 'H') return x; // the hero is moved, never rubbed out
      if (rubbing.current) return { ...x, map: setCell(x.map, r, c, '.') };
      if ('abc'.includes(tool) && !/[abc]/.test(x.map[r][c]) && (x.map.join('').match(/[abc]/g)?.length ?? 0) >= MAX_FOES) return x;
      const only = tool === 'H' || tool === 'D';
      return { ...x, map: setCell(only ? x.map.map(o => o.replaceAll(tool, '.')) : x.map, r, c, tool) };
    });
  };
  const rule = (i: number, patch: Partial<Rule>) => change(x => ({ ...x, rules: x.rules.map((r, k) => { if (k !== i) return r; const n: Rule = { ...r, ...patch }; if (n.when === 'score') n.at ??= 50; else delete n.at; if (NUMBERED.includes(n.do)) n.n ??= 10; else delete n.n; if (n.do === 'say') n.text ??= ''; else delete n.text; return n; }) }));
  const addFoe = () => { change(x => ({ ...x, foes: [...x.foes, { who: (['glitch', 'loopa', 'hoot'] as const)[x.foes.length], move: 'sideways', speed: 1 }], ...(x.foes.length === 0 && !x.rules.some(r => r.when === 'a') ? { rules: [...x.rules, { when: 'a', do: 'hurt' } as Rule].slice(0, MAX_RULES) } : {}) })); setTool('abc'[g.foes.length] as Tool); sfx('pop'); };
  // Taking a character out also takes out its rules and its places on the map; the ones after it move up.
  const dropFoe = (i: number) => { const map: Record<string, string> = {}; 'abc'.split('').forEach((s, k) => { map[s] = k === i ? '.' : k > i ? 'abc'[k - 1] : s; }); change(x => ({ ...x, foes: x.foes.filter((_, k) => k !== i), map: x.map.map(r => r.replace(/[abc]/g, s => map[s])), rules: x.rules.filter(r => r.when !== 'abc'[i]).map(r => ({ ...r, when: (map[r.when] ?? r.when) as When })) })); setTool('#'); sfx('pop'); };
  const whens = WHENS.filter(w => (!'abc'.includes(w) || foeAt(w)) && (w !== 'time' || g.time > 0));
  const warn = [!text.includes('D') && g.rules.some(r => r.when === 'door' || r.do === 'open') && 'Your rules use a door, but there is no door on the map.', ...g.foes.map((f, i) => !text.includes('abc'[i]) && `${crewMember(f.who).name} is not on the map yet.`), !text.includes('*') && g.rules.some(r => r.when === 'item' || r.when === 'allitems') && 'There is nothing to collect on the map yet.', !g.rules.some(r => r.do === 'win') && 'Nobody can win yet: add a rule with “win the game!”.'].filter(Boolean) as string[];

  const done = (e: GameEnd) => { setEnd(e); if (e.won) change({ win: e.log }); };
  return (
    <Maker kind="game" d={d} props={props} steps={['Build', 'Play it']} step={step} setStep={s => { setEnd(null); setRound(r => r + 1); setStep(s); }} theme={g.theme}>
      {step === 1 ? (
        <div className="st-play">
          <GameRun key={round} data={g} title={d.title || 'My game'} making onEnd={done} />
          {end && <div className="st-won" role="status"><b>{end.won ? 'You won your own game!' : end.why}</b> {end.won ? `Score ${end.score}. Is it fun? Too easy? Too hard?` : proven ? 'You won it before, so it can still be shared.' : 'If it is too hard, change the map or the rules.'}
            <button type="button" className="gm-bigbtn small" onClick={() => { setEnd(null); setRound(r => r + 1); }}>↺ Again</button>{(end.won || proven) ? <button type="button" className="gm-bigbtn small" onClick={() => { setStep(2); void d.push(); }}>Next: share ▶</button> : <button type="button" className="gm-bigbtn small" onClick={() => setStep(0)}>Change it</button>}</div>}
        </div>
      ) : (
        <div className="st-make">
          <section className="st-left">
            <div className="st-tools" role="group" aria-label="Tools">{tools.map(t => <button key={t.id} type="button" className={tool === t.id ? 'on' : ''} aria-pressed={tool === t.id} onClick={() => { setTool(t.id); sfx('click'); }}><span className="st-tool-art">{t.art}</span>{t.name}</button>)}</div>
            <PaintGrid map={g.map} onPaint={paint} className={'game g-' + g.theme} label={ch => ({ '.': 'empty', '#': 'wall', '*': 'something to collect', H: 'the hero', D: 'the door' }[ch] ?? crewMember(foeAt(ch)?.who ?? 'glitch').name)}
              draw={ch => (ch === '#' ? <span className={'sg-tile wall demo w-' + g.theme} /> : ch === '*' ? PROPS[g.item]() : ch === 'H' ? <span className="st-herocell"><CrewArt id={g.hero} still label="" /></span> : ch === 'D' ? <Door open={false} /> : foeAt(ch) ? <CrewArt id={foeAt(ch)!.who} still label="" /> : null)} />
            {warn.slice(0, 1).map(w => <p key={w} className="st-tip warn">⚠️ {w}</p>)}
          </section>
          <section className="st-right">
            <div className="st-tabs" role="tablist" aria-label="Settings">{([['map', '🗺 World'], ['cast', '🎭 Characters'], ['rules', '⚡ Rules']] as [Tab, string][]).map(([t, l]) => <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => { setTab(t); sfx('click'); }}>{l}</button>)}</div>
            {tab === 'map' && <>
              <TextField label="What must the player do?" value={g.goal} max={160} placeholder="Find all the maps before…" onChange={goal => change({ goal })} />
              <fieldset className="st-field"><legend>What do we collect?</legend><div className="st-chars">{ITEMS.map(i => <button key={i.id} type="button" className={g.item === i.id ? 'on' : ''} aria-pressed={g.item === i.id} aria-label={i.many} title={i.many} onClick={() => { change({ item: i.id as ItemId }); sfx('pop'); }}>{PROPS[i.id]()}</button>)}</div></fieldset>
              <div className="st-two"><Choice label="Lives" value={g.lives} options={[1, 2, 3, 4, 5].map(n => ({ id: n, name: '❤️'.repeat(n) }))} onChange={lives => change({ lives })} /><Choice label="Time" value={g.time} options={[{ id: 0, name: 'No clock' }, ...[...new Set([15, 20, 30, 45, 60, 90, 120, ...(g.time ? [g.time] : [])])].sort((a, b) => a - b).map(n => ({ id: n, name: `${n} seconds` }))]} onChange={time => change({ time })} /></div>
              <ThemePicker value={g.theme} onChange={theme => change({ theme })} />
            </>}
            {tab === 'cast' && <>
              <CharPicker label="The hero (the player)" value={g.hero} onChange={hero => change({ hero })} />
              {g.foes.map((f, i) => <fieldset key={i} className="st-field st-sel"><legend>Character {i + 1}</legend>
                <CharPicker label="Who is it?" value={f.who} onChange={who => change(x => ({ ...x, foes: x.foes.map((o, k) => (k === i ? { ...o, who } : o)) }))} />
                <div className="st-two"><Choice label="How it moves" value={f.move} options={MOVE_LIST} onChange={move => change(x => ({ ...x, foes: x.foes.map((o, k) => (k === i ? { ...o, move } : o)) }))} />
                  <Choice label="How fast" value={f.speed} options={[{ id: 1, name: 'Slow' }, { id: 2, name: 'Medium' }, { id: 3, name: 'Fast' }]} onChange={v => change(x => ({ ...x, foes: x.foes.map((o, k) => (k === i ? { ...o, speed: v as 1 | 2 | 3 } : o)) }))} /></div>
                <div className="st-pills"><button type="button" onClick={() => dropFoe(i)}>🗑 Take out</button></div></fieldset>)}
              {g.foes.length < 3 ? <button type="button" className="st-plus" onClick={addFoe}>+ Add a character</button> : <p className="st-tip">You have 3 characters. That is the most a game can have.</p>}
              <p className="st-tip">Is it a friend or a danger? You decide with your rules.</p>
            </>}
            {tab === 'rules' && <>
              <p className="st-tip">Rules make the game work. They run from top to bottom.</p>
              <ol className="st-rules">{g.rules.map((r, i) => <li key={i}>
                <div className="st-rule-row"><b>When</b><select aria-label={`Rule ${i + 1}: when`} value={r.when} onChange={e => rule(i, { when: e.target.value as When })}>{(whens.includes(r.when) ? whens : [...whens, r.when]).map(w => <option key={w} value={w}>{whenText(w, g)}</option>)}</select>
                  {r.when === 'score' && <Num label="points" value={r.at ?? 50} max={999} onChange={at => rule(i, { at })} />}</div>
                <div className="st-rule-row then"><b>Do</b><select aria-label={`Rule ${i + 1}: do`} value={r.do} onChange={e => rule(i, { do: e.target.value as Do })}>{DOS.filter(o => (o !== 'gone' || 'abc'.includes(r.when) || r.do === 'gone') && (o !== 'seconds' || g.time > 0 || r.do === 'seconds')).map(o => <option key={o} value={o}>{doText(o)}</option>)}</select>
                  {NUMBERED.includes(r.do) && <Num label="how many" value={r.n ?? 10} max={100} onChange={n => rule(i, { n })} />}
                  {r.do === 'say' && <input className="st-say" aria-label="Words to say" value={r.text ?? ''} maxLength={40} placeholder="Yippee!" onChange={e => rule(i, { text: e.target.value })} />}</div>
                <button type="button" className="st-del" aria-label={`Delete rule ${i + 1}`} onClick={() => { change(x => ({ ...x, rules: x.rules.filter((_, k) => k !== i) })); sfx('pop'); }}>✕</button></li>)}</ol>
              {g.rules.length < MAX_RULES && <button type="button" className="st-plus" onClick={() => { change(x => ({ ...x, rules: [...x.rules, x.rules.some(r => r.do === 'win') ? { when: 'item', do: 'points', n: 10 } : { when: 'allitems', do: 'win' }] })); sfx('pop'); }}>+ Add a rule</button>}
            </>}
          </section>
        </div>
      )}
    </Maker>
  );
}

function Num({ label, value, max, onChange }: { label: string; value: number; max: number; onChange: (n: number) => void }) {
  const [t, setT] = useState(String(value));
  return <input className="st-num" type="number" inputMode="numeric" min={1} max={max} aria-label={label} value={Number(t) === value || t === '' ? t : String(value)} onChange={e => { setT(e.target.value); const n = Math.round(Number(e.target.value)); if (e.target.value && n >= 1 && n <= max) onChange(n); }} onBlur={() => setT(String(value))} />;
}
