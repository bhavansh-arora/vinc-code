'use client';
import { useMemo, useRef, useState } from 'react';
import CrewArt from '@/components/CrewArt';
import { sfx } from '@/components/play/fx';
import type { Lab, OrderLab, SortLab } from '@/data/ai';
import ChartLab from './ChartLab';
import { sample, scores } from './mango';

type Done = { onDone: () => void };
const Say = ({ who = 'vinc', kind, children }: { who?: 'vinc' | 'glitch' | 'hoot'; kind: 'good' | 'hint' | 'show'; children: React.ReactNode }) =>
  <div className={'lc-say ' + kind} role="status"><CrewArt id={who} className="lc-friend" /><div>{children}</div></div>;
const Slide = ({ id, label, value, min, max, step = 1, unit = '', set }: { id: string; label: string; value: number; min: number; max: number; step?: number; unit?: string; set: (v: number) => void }) => (
  <div className="lab-slide"><label htmlFor={id}>{label}</label><input id={id} type="range" min={min} max={max} step={step} value={value} onChange={e => set(Number(e.target.value))} /><output htmlFor={id}>{value}{unit}</output></div>
);
const Meter = ({ label, value }: { label: string; value: number }) => (
  <div className="lab-meter"><span>{label}</span><div className="bar" role="img" aria-label={`${label}: ${value}%`}><span style={{ width: value + '%' }} /></div><b>{value}%</b></div>
);

/* ---------- sort into boxes ---------- */
function Sort({ lab, onDone }: { lab: SortLab } & Done) {
  const [at, setAt] = useState(0), [miss, setMiss] = useState<string | null>(null), [said, setSaid] = useState(''), [first, setFirst] = useState(0), [boxed, setBoxed] = useState<number[]>([]);
  const it = lab.items[at];
  function drop(bin: string) {
    if (bin === it.bin) {
      sfx('spark'); setSaid(it.why); if (!miss) setFirst(f => f + 1);
      setBoxed(b => [...b, at]); setMiss(null); setAt(at + 1);
      if (at + 1 === lab.items.length) { sfx('win'); onDone(); }
    } else { sfx('bump'); setMiss(bin); setSaid(''); }
  }
  return (
    <div className="stack" style={{ gap: 14 }}>
      {it ? <div className="lab-card" key={at}><span className="small muted">{at + 1} of {lab.items.length}</span><b>{it.text}</b></div>
        : <Say kind="good"><b>All sorted! {first} of {lab.items.length} right at the first try.</b><p>{said}</p></Say>}
      {it && <div aria-live="polite">{miss ? <Say who="glitch" kind="hint"><b>Hee hee, not that box!</b><p>Think again: what is this one really?</p></Say> : said && <Say kind="good"><b>Right!</b><p>{said}</p></Say>}</div>}
      <div className="lab-bins">{lab.bins.map(b => (
        <button type="button" key={b.id} className={'lab-bin' + (miss === b.id ? ' no' : '')} disabled={!it} onClick={() => drop(b.id)}>
          <span className="ic" aria-hidden="true">{b.icon}</span><b>{b.label}</b>
          <span className="in">{boxed.filter(k => lab.items[k].bin === b.id).map(k => <i key={k}>{lab.items[k].text}</i>)}</span>
        </button>))}</div>
      {!it && <div><button type="button" className="btn small" onClick={() => { setAt(0); setBoxed([]); setFirst(0); setSaid(''); }}>Play again</button></div>}
    </div>
  );
}

/* ---------- put steps in order ---------- */
function Order({ lab, onDone }: { lab: OrderLab } & Done) {
  const n = lab.steps.length;
  const [list, setList] = useState(() => Array.from({ length: n }, (_, i) => (i * 3 + 2) % n)); // n = 7, so this is a fixed shuffle
  const [seen, setSeen] = useState<boolean[] | null>(null);
  const ok = !!seen && seen.every(Boolean);
  const move = (i: number, d: number) => { const l = [...list]; [l[i], l[i + d]] = [l[i + d], l[i]]; setList(l); setSeen(null); sfx('pop'); };
  return (
    <div className="stack" style={{ gap: 12 }}>
      <ol className="lab-order">{list.map((s, i) => (
        <li key={s} className={seen ? (seen[i] ? 'yes' : 'no') : ''}><span className="n">{i + 1}</span><span className="tx"><b>{lab.steps[s].title}</b>{ok && <span className="small muted">{lab.steps[s].what}</span>}</span>
          {!ok && <span className="row" style={{ gap: 4 }}><button type="button" className="btn small quiet" disabled={i === 0} aria-label={`Move "${lab.steps[s].title}" up`} onClick={() => move(i, -1)}>↑</button><button type="button" className="btn small quiet" disabled={i === n - 1} aria-label={`Move "${lab.steps[s].title}" down`} onClick={() => move(i, 1)}>↓</button></span>}</li>))}</ol>
      {ok ? <Say kind="good"><b>The project is saved!</b><p>Notice how the last step leads back to the data. A project goes round more than once.</p></Say>
        : <>{seen && <Say who="glitch" kind="hint"><b>{seen.filter(Boolean).length} of {n} are in the right place.</b><p>Ask of each step: what must be ready before I can do this?</p></Say>}
          <div><button type="button" className="btn primary" onClick={() => { const r = list.map((s, i) => s === i); setSeen(r); if (r.every(Boolean)) { sfx('win'); onDone(); } else sfx('bump'); }}>Check the plan</button></div></>}
    </div>
  );
}

/* ---------- one if-then rule ---------- */
const FRUIT: [number, number, number, boolean][] = [ // weight in g, softness 0-10, yellow 0-10, ripe
  [180, 7, 8, true], [240, 3, 7, false], [210, 8, 2, true], [160, 2, 2, false], [260, 7, 9, true], [200, 4, 3, false], [190, 6, 3, true], [230, 2, 4, false], [170, 8, 7, true], [250, 4, 1, false], [220, 6, 8, true], [205, 3, 6, false]];
const NEW: [number, number, number, boolean][] = [[195, 7, 1, true], [245, 3, 8, false], [175, 6, 9, true], [215, 2, 3, false], [185, 8, 2, true], [255, 4, 6, false], [225, 5, 7, true], [165, 3, 2, false]];
const FEATURES = [{ k: 0, name: 'weight', unit: ' g', min: 150, max: 270, step: 5, start: 200 }, { k: 1, name: 'softness', unit: '', min: 0, max: 10, step: 1, start: 9 }, { k: 2, name: 'yellowness', unit: '', min: 0, max: 10, step: 1, start: 5 }] as const;
function Rule({ onDone }: Done) {
  const [f, setF] = useState(0), [cut, setCut] = useState<number>(FEATURES[0].start), [tested, setTested] = useState(false);
  const F = FEATURES[f], says = (m: readonly (number | boolean)[]) => (m[F.k] as number) > cut;
  const right = (l: typeof FRUIT) => l.filter(m => says(m) === m[3]).length;
  const a = right(FRUIT), b = right(NEW);
  const Row = ({ l }: { l: typeof FRUIT }) => <div className="lab-fruit">{l.map((m, i) => { const ok = says(m) === m[3]; return (
    <div key={i} className={ok ? 'ok' : 'bad'}><span className="mango" style={{ background: `color-mix(in srgb, #F2B705 ${m[2] * 10}%, #6FA53A)` }} aria-hidden="true" /><span className="small">{m[0]} g · soft {m[1]} · yellow {m[2]}</span><b className="small">{m[3] ? 'ripe' : 'not ripe'} {ok ? '✓' : '✗'}</b></div>); })}</div>;
  return (
    <div className="stack" style={{ gap: 14 }}>
      <div className="row" role="group" aria-label="What Vinc measures">{FEATURES.map((x, i) => <button key={x.name} type="button" className={'btn small' + (i === f ? ' primary' : '')} aria-pressed={i === f} onClick={() => { setF(i); setCut(x.start); setTested(false); }}>{x.name}</button>)}</div>
      <pre className="lab-code">{`if ${F.name} > ${cut}${F.unit}:\n    say("ripe")\nelse:\n    say("not ripe")`}</pre>
      <Slide id="rule-cut" label="Cut-off" value={cut} min={F.min} max={F.max} step={F.step} unit={F.unit} set={v => { setCut(v); setTested(false); }} />
      <p><b>{a} of {FRUIT.length} right</b> on the mangoes Vinc can see.</p>
      <Row l={FRUIT} />
      {!tested ? <div><button type="button" className="btn primary" onClick={() => { setTested(true); if (a >= 11) { sfx('win'); onDone(); } else sfx('pop'); }}>Test on 8 new mangoes</button></div>
        : <><p><b>{b} of {NEW.length} right</b> on mangoes he has never seen.</p><Row l={NEW} />
          {a >= 11 ? <Say kind="good"><b>A rule that works on new mangoes!</b><p>Softness is a good clue. Colour fools him, because some mangoes stay green when they are ripe. {b < NEW.length ? 'It is still not perfect: real mangoes are never as tidy as our numbers.' : ''}</p></Say>
            : <Say who="hoot" kind="hint"><b>There is a better clue.</b><p>Look at the mangoes marked ✗. Which number is always high when a mango is ripe?</p></Say>}</>}
    </div>
  );
}

/* ---------- password strength ---------- */
const COMMON = ['password', 'qwerty', '12345', 'iloveyou', 'admin', 'abc123', 'welcome', 'india', 'cricket', 'dragon', 'letmein', '11111', '00000'];
function strength(p: string) {
  const tips: string[] = [], low = p.toLowerCase();
  const kinds = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter(r => r.test(p)).length;
  let s = Math.min(70, p.length * 4) + kinds * 7;
  if (p.length < 12) tips.push('Make it longer: 12 characters or more. Four random words work well.');
  if (COMMON.some(c => low.includes(c))) { s = Math.min(s, 20); tips.push('It has a very common word or pattern. Those are guessed first.'); }
  if (/(.)\1\1/.test(p)) { s -= 20; tips.push('The same letter three times is easy to guess.'); }
  if (/(19|20)\d\d/.test(p)) { s -= 15; tips.push('A year looks like a birthday. Leave it out.'); }
  if (new Set(low).size < 6) { s = Math.min(s, 30); if (p.length >= 12) tips.push('Use more different letters.'); }
  s = Math.max(p ? 5 : 0, Math.min(100, s));
  return { s, tips, word: !p ? 'Type something' : s < 35 ? 'Weak' : s < 65 ? 'Getting there' : s < 80 ? 'Good' : 'Strong' };
}
function Password({ onDone }: Done) {
  const [p, setP] = useState(''), r = strength(p), won = useRef(false);
  return (
    <div className="stack" style={{ gap: 12 }}>
      <div className="field"><label htmlFor="gym">A made-up password (not your real one!)</label><input id="gym" className="input mono" value={p} maxLength={60} autoComplete="off" autoCapitalize="none" spellCheck={false} data-1p-ignore data-lpignore="true" onChange={e => { const v = e.target.value; setP(v); if (!won.current && strength(v).s >= 80) { won.current = true; sfx('win'); onDone(); } }} /></div>
      <Meter label={r.word} value={r.s} />
      {r.s >= 80 ? <Say kind="good"><b>Strong! Glitch gives up.</b><p>Now make a different one like it for each real account, and tell only a parent.</p></Say>
        : p && r.tips.length > 0 && <Say who="glitch" kind="hint"><b>Hee hee, I can guess that!</b>{r.tips.map(t => <p key={t}>{t}</p>)}</Say>}
    </div>
  );
}

/* ---------- fit a line ---------- */
const ICE: [number, number][] = [[24, 21], [25, 26], [26, 25], [27, 33], [28, 34], [29, 41], [30, 40], [31, 49], [32, 48], [33, 56], [34, 57]];
const fit = (() => { const n = ICE.length, mx = ICE.reduce((t, p) => t + p[0], 0) / n, my = ICE.reduce((t, p) => t + p[1], 0) / n; const k = ICE.reduce((t, p) => t + (p[0] - mx) * (p[1] - my), 0) / ICE.reduce((t, p) => t + (p[0] - mx) ** 2, 0); return { l: my + k * (22 - mx), r: my + k * (36 - mx) }; })();
function Predict({ onDone }: Done) {
  const [l, setL] = useState(45), [r, setR] = useState(45), [won, setWon] = useState(false), [tip, setTip] = useState<number | null>(null);
  const line = (x: number, a = l, b = r) => a + (b - a) * (x - 22) / 14;
  const err = ICE.reduce((t, [x, y]) => t + Math.abs(line(x) - y), 0) / ICE.length;
  const X = (x: number) => 44 + (x - 22) / 14 * 440, Y = (y: number) => 262 - y / 80 * 240;
  return (
    <div className="stack" style={{ gap: 12 }}>
      <div className="lab-plot"><svg viewBox="0 0 500 306" role="img" aria-label={`Ice creams sold for temperatures from 24 to 34 degrees, with your line. The line is off by ${err.toFixed(1)} ice creams on average.`}>
        {[0, 20, 40, 60, 80].map(y => <g key={y}><line className="grid" x1={44} x2={484} y1={Y(y)} y2={Y(y)} /><text className="ax" x={36} y={Y(y) + 4} textAnchor="end">{y}</text></g>)}
        {[22, 24, 26, 28, 30, 32, 34, 36].map(x => <text key={x} className="ax" x={X(x)} y={280} textAnchor="middle">{x}°</text>)}
        <text className="ax" x={264} y={300} textAnchor="middle">Temperature at noon (°C)</text><text className="ax" x={44} y={14}>Ice creams sold</text>
        {ICE.map(([x, y]) => <line key={x} className="gap" x1={X(x)} x2={X(x)} y1={Y(y)} y2={Y(line(x))} />)}
        <line className="fit" x1={X(22)} y1={Y(l)} x2={X(36)} y2={Y(r)} />
        {ICE.map(([x, y], i) => <g key={x} onPointerEnter={() => setTip(i)} onPointerLeave={() => setTip(null)}><circle className="hit" cx={X(x)} cy={Y(y)} r={14} /><circle className="dot" cx={X(x)} cy={Y(y)} r={5} /></g>)}
        {tip !== null && <g pointerEvents="none"><rect className="tipbox" x={Math.min(X(ICE[tip][0]) - 52, 380)} y={Y(ICE[tip][1]) - 36} width={104} height={24} rx={6} /><text className="tip" x={Math.min(X(ICE[tip][0]), 432)} y={Y(ICE[tip][1]) - 20} textAnchor="middle">{ICE[tip][0]}°, {ICE[tip][1]} sold</text></g>}
      </svg></div>
      <Slide id="pl" label="Left end of the line" value={l} min={0} max={80} set={setL} /><Slide id="pr" label="Right end of the line" value={r} min={0} max={80} set={setR} />
      <p>Your line misses the dots by <b>{err.toFixed(1)} ice creams</b> on average. Try to get below 3.</p>
      {won ? <Say kind="good"><b>Your line says: about {Math.round(line(36))} ice creams on a day of 36°.</b><p>The computer&apos;s best line says {Math.round(fit.r)}. This is regression. Careful: 36° is a little hotter than any day in the data, so nobody can be sure.</p></Say>
        : err < 3 ? <div><button type="button" className="btn primary" onClick={() => { setWon(true); sfx('win'); onDone(); }}>Predict a day of 36°</button></div> : null}
      <details><summary className="small">Show the data as a table</summary><div className="table-wrap"><table className="data"><thead><tr><th>Temperature</th><th className="num">Ice creams sold</th></tr></thead><tbody>{ICE.map(([x, y]) => <tr key={x}><td>{x}°</td><td className="num">{y}</td></tr>)}</tbody></table></div></details>
    </div>
  );
}

/* ---------- fairness ---------- */
function Unfair({ onDone }: Done) {
  const [a, setA] = useState(40), [l, setL] = useState(2), [won, setWon] = useState(false);
  const s = useMemo(() => scores(sample(a, l)), [a, l]), gap = Math.abs(s.a - s.l);
  const change = (na: number, nl: number) => { setA(na); setL(nl); const n = scores(sample(na, nl)); if (!won && na + nl > 0 && Math.abs(n.a - n.l) <= 10 && Math.min(n.a, n.l) >= 80) { setWon(true); sfx('win'); onDone(); } };
  return (
    <div className="stack" style={{ gap: 12 }}>
      <Slide id="ua" label="🥭 Yellow Alphonso photos" value={a} min={0} max={40} step={2} set={v => change(v, l)} /><Slide id="ul" label="🍏 Green Langra photos" value={l} min={0} max={40} step={2} set={v => change(a, v)} />
      <div className="stack" style={{ gap: 8 }}><b className="small">How often Vinc is right, on 40 new mangoes of each kind</b><Meter label="Alphonso" value={s.a} /><Meter label="Langra" value={s.l} /><Meter label="Average" value={s.avg} /></div>
      {won ? <Say kind="good"><b>Now he is fair to both.</b><p>Nobody changed the computer. Only the examples changed. That is where most bias comes from.</p></Say>
        : <Say who="hoot" kind="hint"><b>{gap > 10 ? `He is ${gap} points better at one kind.` : 'Even, but not good enough yet.'}</b><p>{gap > 10 ? 'The average looks fine and hides the problem. Get both above 80%, with 10 points or less between them.' : 'He needs more examples. Get both above 80%.'}</p></Say>}
      <p className="small muted">This is a real, very small AI running on this page: it compares each new mango with the five most similar ones it has seen.</p>
    </div>
  );
}
function Balance({ onDone }: Done) {
  const [l, setL] = useState(2), [bad, setBad] = useState(false), [met, setMet] = useState(false), [won, setWon] = useState(false);
  const s = useMemo(() => scores(sample(20 - l, l, bad)), [l, bad]);
  const move = (v: number) => { setL(v); if (!bad) { const n = scores(sample(20 - v, v)); if (n.a >= 80 && n.l >= 80 && !met) { setMet(true); sfx('spark'); } } };
  return (
    <div className="stack" style={{ gap: 12 }}>
      <Slide id="bl" label="Photos of green Langra (the rest are Alphonso)" value={l} min={0} max={20} set={move} />
      <p><b>{20 - l} Alphonso + {l} Langra = 20 photos</b></p>
      <div className="stack" style={{ gap: 8 }}><Meter label="Alphonso" value={s.a} /><Meter label="Langra" value={s.l} /><Meter label="Average" value={s.avg} /></div>
      {!met ? <Say who="hoot" kind="hint"><b>Goal: 80% or more for both kinds.</b><p>You cannot buy more photos. Share the 20 better.</p></Say>
        : <><label className="choice"><input type="checkbox" checked={bad} onChange={e => { setBad(e.target.checked); sfx(e.target.checked ? 'bump' : 'pop'); if (e.target.checked && !won) { setWon(true); onDone(); } }} /> A careless labeller marks every green mango &quot;not ripe&quot;</label>
          {!won ? <Say kind="good"><b>Fair with only 20 photos!</b><p>Now switch on the careless labeller and watch the Langra score.</p></Say>
            : bad ? <Say who="glitch" kind="show"><b>Same photos, wrong labels.</b><p>Vinc learned the labeller&apos;s mistake: Langra falls to {s.l}%, and the average still says {s.avg}%. Always check the labels, and always look at each group.</p></Say>
              : <Say kind="good"><b>Good labels are back.</b><p>Fair data needs two things: enough examples of everyone, and honest labels.</p></Say>}</>}
    </div>
  );
}

/* ---------- draw and train ---------- */
const N = 16;
const blur = (g: Uint8Array) => { const o = new Float32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let t = 0, w = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= N || Y >= N) continue; const k = i || j ? 1 : 2; t += g[Y * N + X] * k; w += k; } o[y * N + x] = t / w; } const len = Math.hypot(...o) || 1; return o.map(v => v / len); };
function judge(ex: Uint8Array[][], g: Uint8Array) {
  const v = blur(g), like = ex.map(list => { const s = list.map(e => blur(e).reduce((t, x, i) => t + x * v[i], 0)).sort((a, b) => b - a).slice(0, 2); return s.reduce((a, b) => a + b, 0) / s.length; });
  const e = like.map(x => Math.exp(x * 9)), t = e[0] + e[1], best = e[0] >= e[1] ? 0 : 1;
  return { best, sure: Math.round(e[best] / t * 100) };
}
function Tiny({ g }: { g: Uint8Array }) { return <svg viewBox={`0 0 ${N} ${N}`} className="lab-tiny" aria-hidden="true">{[...g].map((v, i) => (v ? <rect key={i} x={i % N} y={Math.floor(i / N)} width={1.05} height={1.05} /> : null))}</svg>; }
function Teach({ onDone }: Done) {
  const [names, setNames] = useState(['circle', 'cross']), [ex, setEx] = useState<Uint8Array[][]>([[], []]), [grid, setGrid] = useState(() => new Uint8Array(N * N));
  const [out, setOut] = useState<{ best: number; sure: number } | null>(null), [score, setScore] = useState({ right: 0, all: 0 }), pen = useRef(false), box = useRef<HTMLDivElement>(null);
  const empty = !grid.some(Boolean), ready = ex.every(x => x.length >= 3);
  const paint = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * N), y = Math.floor((e.clientY - r.top) / r.height * N);
    setGrid(g => { const n = g.slice(); for (const [i, j] of [[0, 0], [1, 0], [0, 1]]) if (x + i >= 0 && x + i < N && y + j >= 0 && y + j < N) n[(y + j) * N + x + i] = 1; return n; }); setOut(null);
  };
  const clear = () => { setGrid(new Uint8Array(N * N)); setOut(null); };
  const add = (k: number) => { setEx(e => e.map((l, i) => (i === k ? [...l, grid].slice(-12) : l))); sfx('drop'); clear(); };
  const mark = (ok: boolean) => { const s = { right: score.right + (ok ? 1 : 0), all: score.all + 1 }; setScore(s); sfx(ok ? 'spark' : 'bump'); if (s.all === 3) { sfx('win'); onDone(); } if (ok) clear(); else setOut(null); };
  return (
    <div className="lab-teach">
      <div className="stack" style={{ gap: 10 }}>
        <div ref={box} className="lab-draw" role="img" aria-label="Drawing board. Draw with your finger or mouse." onPointerDown={e => { pen.current = true; e.currentTarget.setPointerCapture(e.pointerId); paint(e); }} onPointerMove={e => { if (pen.current) paint(e); }} onPointerUp={() => { pen.current = false; }} onPointerCancel={() => { pen.current = false; }}>
          <Tiny g={grid} />{empty && <span className="ph">Draw here</span>}
        </div>
        <div className="row"><button type="button" className="btn small quiet" onClick={clear} disabled={empty}>Clear</button><button type="button" className="btn small primary" disabled={empty || !ready} onClick={() => { setOut(judge(ex, grid)); sfx('pop'); }}>What is this, Vinc?</button></div>
        <p className="small muted">{ready ? `Tested ${score.all} drawing${score.all === 1 ? '' : 's'}, ${score.right} right.${score.all < 3 ? ' Test at least 3.' : ''}` : 'First give him 3 examples of each.'}</p>
      </div>
      <div className="stack" style={{ gap: 12 }}>
        {names.map((nm, k) => (
          <div key={k} className="lab-class"><div className="row"><input className="input" aria-label={`Name of group ${k + 1}`} maxLength={16} value={nm} onChange={e => setNames(n => n.map((x, i) => (i === k ? e.target.value : x)))} /><button type="button" className="btn small" disabled={empty} onClick={() => add(k)}>This is {/^[aeiou]/i.test(nm) ? 'an' : 'a'} {nm || '...'}</button></div>
            <div className="lab-ex">{ex[k].map((g, i) => <button type="button" key={i} title="Remove this example" aria-label={`Remove example ${i + 1} of ${nm}`} onClick={() => setEx(e => e.map((l, j) => (j === k ? l.filter((_, z) => z !== i) : l)))}><Tiny g={g} /></button>)}{ex[k].length < 3 && <span className="small muted">{3 - ex[k].length} more to go</span>}</div></div>))}
        {out ? <Say kind="show"><b>I think it is: {names[out.best]}, {out.sure}% sure.</b><p>{out.sure < 65 ? 'I am almost guessing!' : out.sure < 85 ? 'I am fairly sure.' : 'It looks a lot like your examples.'} Am I right?</p><div className="row"><button type="button" className="btn small primary" onClick={() => mark(true)}>Yes!</button><button type="button" className="btn small" onClick={() => mark(false)}>No</button></div></Say>
          : score.all >= 3 ? <Say kind="good"><b>{score.right} of {score.all} right.</b><p>{score.right < score.all ? 'Your drawing is still there: add it to the right group as a new example, then test again. That is how AI gets better.' : 'Now try to fool him: draw very small, or in a corner.'}</p></Say> : null}
        <p className="small muted">Everything stays on this screen. Your drawings are not sent or saved.</p>
      </div>
    </div>
  );
}

export default function LabBox({ lab, id, done, save, trick }: { lab: Lab; id: string; done: boolean; save: boolean; trick: boolean }) {
  const [ok, setOk] = useState(done);
  const onDone = () => { if (ok) return; setOk(true); if (save) fetch('/api/learn/lab', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) }).catch(() => {}); };
  return (
    <section className="card stack" style={{ gap: 14 }} aria-label={lab.title}>
      <div className="spread"><div><div className="eyebrow">Hands-on lab</div><h2>{lab.title}</h2></div>{ok && <span className="badge good">★ Lab done</span>}</div>
      <p>{lab.intro}</p>
      {lab.kind === 'sort' ? <Sort lab={lab} onDone={onDone} /> : lab.kind === 'order' ? <Order lab={lab} onDone={onDone} /> : lab.kind === 'rule' ? <Rule onDone={onDone} />
        : lab.kind === 'password' ? <Password onDone={onDone} /> : lab.kind === 'predict' ? <Predict onDone={onDone} /> : lab.kind === 'chart' ? <ChartLab onDone={onDone} trick={trick} />
          : lab.kind === 'unfair' ? <Unfair onDone={onDone} /> : lab.kind === 'balance' ? <Balance onDone={onDone} /> : <Teach onDone={onDone} />}
    </section>
  );
}
