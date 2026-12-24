'use client';
import { useRef, useState } from 'react';
import CrewArt from '@/components/CrewArt';
import Board3D from '@/components/lessons/Board3D';
import { BLOCK_WORD, BlockIcon } from '@/components/play/JuniorStrip';
import { PROPS } from '@/components/play/Cutscene';
import { sfx } from '@/components/play/fx';
import LevelRun from './LevelRun';
import { CharPicker, Maker, PaintGrid, TextField, ThemePicker, setCell, useDraft, type MakerProps } from './parts';
import { ALL_BLOCKS, L_COLS, L_MAPS, L_MIN, L_ROWS, blankMap, levelResult, type LevelData } from '@/lib/studio';

const NONE: never[] = [];
const TOOLS = [{ id: 'V', name: 'Vinc' }, { id: '*', name: 'Spark' }, { id: '#', name: 'Crate' }, { id: '.', name: 'Rubber' }] as const;
const SAY: Record<string, string> = { '.': 'empty', '#': 'crate', '*': 'spark', '^': 'Vinc looking up', '>': 'Vinc looking right', v: 'Vinc looking down', '<': 'Vinc looking left' };
const TURN = '^>v<';

export default function LevelMaker(props: MakerProps<LevelData>) {
  const d = useDraft('level', props.start, props.demo), { data, change } = d;
  const [step, setStep] = useState<0 | 1 | 2>(0), [tool, setTool] = useState<'V' | '*' | '#' | '.'>('*'), [at, setAt] = useState(0), [solved, setSolved] = useState<number | null>(null);
  const map = data.maps[at] ?? data.maps[0], rows = map.length, cols = map[0].length;
  const setMap = (m: string[]) => change(x => ({ ...x, maps: x.maps.map((o, i) => (i === at ? m : o)) }));

  /** Works from the newest map, so a quick drag never loses squares. */
  const edit = (f: (m: string[]) => string[]) => change(x => ({ ...x, maps: x.maps.map((o, i) => (i === at ? f(o) : o)) }));
  const rubbing = useRef(false);
  const paint = (r: number, c: number, first: boolean) => {
    const was = map[r][c], onVinc = TURN.includes(was);
    if (tool === 'V') {
      // Tapping Vinc again turns him.
      if (onVinc) { if (first) { edit(m => setCell(m, r, c, TURN[(TURN.indexOf(m[r][c]) + 1) % 4])); sfx('turn'); } return; }
      edit(m => { const face = m.join('').match(/[\^>v<]/)?.[0] ?? '>'; return setCell(m.map(x => x.replace(/[\^>v<]/g, '.')), r, c, face); }); if (first) sfx('drop'); return;
    }
    if (first) { rubbing.current = tool === '.' || was === tool; sfx(onVinc ? 'bump' : 'drop'); }
    edit(m => (TURN.includes(m[r][c]) ? m : setCell(m, r, c, rubbing.current ? '.' : tool)));
  };
  const resize = (dr: number, dc: number) => {
    const R = Math.max(L_MIN, Math.min(L_ROWS, rows + dr)), C = Math.max(L_MIN, Math.min(L_COLS, cols + dc));
    let m = map.slice(0, R).map(x => x.slice(0, C).padEnd(C, '.'));
    while (m.length < R) m.push('.'.repeat(C));
    if (!/[\^>v<]/.test(m.join(''))) m = setCell(m, R - 1, 0, '>');
    setMap(m); sfx('click');
  };
  const mode = (m: 'blocks' | 'code') => { if (m !== data.mode) { change(x => ({ ...x, mode: m, solution: '', maps: m === 'blocks' ? x.maps.slice(0, 1) : x.maps })); setAt(0); sfx('click'); } };

  return (
    <Maker kind="level" d={d} props={props} steps={['Build', 'Solve it']} step={step} setStep={s => { setSolved(null); setStep(s); }} theme={data.theme}>
      {step === 1 ? (
        <div className="st-play">
          <LevelRun key={data.mode} data={data} code={data.solution} making onCode={c => change({ solution: c })} onSolved={(_, size) => setSolved(size)} />
          {solved !== null && levelResult(data, data.solution).passed && <div className="st-won" role="status"><b>You solved it!</b> Players get 3 stars with {solved} {data.mode === 'blocks' ? 'blocks' : 'lines'} or fewer.<button type="button" className="gm-bigbtn small" onClick={() => setStep(2)}>Next: share ▶</button></div>}
        </div>
      ) : (
        <div className="st-make">
          <section className="st-left">
            <div className="st-tools" role="group" aria-label="Tools">
              {TOOLS.map(t => <button key={t.id} type="button" className={tool === t.id ? 'on' : ''} aria-pressed={tool === t.id} onClick={() => { setTool(t.id); sfx('click'); }}><span className="st-tool-art">{t.id === 'V' ? <CrewArt id="vinc" still label="" /> : t.id === '*' ? PROPS.spark() : t.id === '#' ? PROPS.crate() : '🧽'}</span>{t.name}</button>)}
            </div>
            {tool === 'V' && <p className="st-tip">Tap Vinc again to turn him.</p>}
            <PaintGrid map={map} onPaint={paint} label={ch => SAY[ch]} className={'g-' + data.theme} draw={ch => (ch === '#' ? PROPS.crate() : ch === '*' ? PROPS.spark() : ch === '.' ? null : <span className={'st-vinc d' + TURN.indexOf(ch)}><CrewArt id="vinc" still label="" /><i aria-hidden="true">➤</i></span>)} />
            <div className="st-size">
              <span>Wide <button type="button" onClick={() => resize(0, -1)} disabled={cols <= L_MIN} aria-label="Less wide">−</button><b>{cols}</b><button type="button" onClick={() => resize(0, 1)} disabled={cols >= L_COLS} aria-label="Wider">+</button></span>
              <span>Tall <button type="button" onClick={() => resize(-1, 0)} disabled={rows <= L_MIN} aria-label="Less tall">−</button><b>{rows}</b><button type="button" onClick={() => resize(1, 0)} disabled={rows >= L_ROWS} aria-label="Taller">+</button></span>
              {data.mode === 'code' && <span className="st-boards">Boards {data.maps.map((_, i) => <button key={i} type="button" className={i === at ? 'on' : ''} aria-pressed={i === at} onClick={() => setAt(i)}>{i + 1}</button>)}
                {data.maps.length < L_MAPS && <button type="button" onClick={() => { change(x => ({ ...x, maps: [...x.maps, blankMap(rows, cols)] })); setAt(data.maps.length); sfx('pop'); }} aria-label="Add a board">+</button>}
                {data.maps.length > 1 && <button type="button" onClick={() => { change(x => ({ ...x, maps: x.maps.filter((_, i) => i !== at) })); setAt(0); sfx('pop'); }} aria-label="Delete this board">🗑</button>}</span>}
            </div>
            {data.mode === 'code' && data.maps.length > 1 && <p className="st-tip">One program must solve every board. Great for if and while!</p>}
          </section>
          <section className="st-right">
            <div className="st-preview"><Board3D map={map} trace={NONE} frame={-1} won={false} stepMs={300} theme={data.theme} className="gm-board" hint={false} /></div>
            <TextField label="What must the player do?" value={data.task} max={160} placeholder="Collect all the sparks, but watch out for…" onChange={task => change({ task })} />
            <TextField label="A hint (you can leave it empty)" value={data.hint} max={120} rows={1} onChange={hint => change({ hint })} />
            {props.grade >= 5 && <fieldset className="st-field"><legend>How do players solve it?</legend><div className="st-pills"><button type="button" className={data.mode === 'blocks' ? 'on' : ''} aria-pressed={data.mode === 'blocks'} onClick={() => mode('blocks')}>Picture blocks</button><button type="button" className={data.mode === 'code' ? 'on' : ''} aria-pressed={data.mode === 'code'} onClick={() => mode('code')}>Typed code</button></div></fieldset>}
            {data.mode === 'blocks' && <fieldset className="st-field"><legend>Blocks players can use</legend><div className="st-blocks">{ALL_BLOCKS.map(b => <button key={b} type="button" disabled={b === 'step'} className={'gj-block b-' + b + (data.palette.includes(b) ? '' : ' off')} aria-pressed={data.palette.includes(b)} aria-label={BLOCK_WORD[b]} title={BLOCK_WORD[b]} onClick={() => { sfx('click'); change({ palette: data.palette.includes(b) ? data.palette.filter(x => x !== b) : ALL_BLOCKS.filter(x => x === b || data.palette.includes(x)) }); }}><BlockIcon name={b} /></button>)}</div></fieldset>}
            <ThemePicker value={data.theme} onChange={theme => change({ theme })} />
            <CharPicker label="Who gives the mission?" value={data.tutor} onChange={tutor => change({ tutor })} />
          </section>
        </div>
      )}
    </Maker>
  );
}
