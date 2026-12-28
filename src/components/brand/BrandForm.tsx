'use client';
import { useActionState, useEffect, useMemo, useState } from 'react';
import { saveBrandAction } from '@/app/brand-actions';
import { LOGO_MAX, NAME_MAX, PRESETS, VINC_ACCENT, VINC_COLOR, brandCss, hex, surface, vincCss, type Brand } from '@/lib/brand';
import Mark, { Powered } from './Mark';

/** Draws the chosen picture again as a small PNG in the browser: every format works, and only a clean PNG is stored. */
async function toPng(f: File): Promise<string> {
  const url = URL.createObjectURL(f);
  try {
    const im = new Image(); im.src = url; await im.decode();
    const w = im.naturalWidth || 256, h = im.naturalHeight || 256;
    for (const most of [320, 220, 140]) {
      const k = Math.min(most / Math.max(w, h), Math.max(w, h) < most && f.type !== 'image/svg+xml' ? 1 : most / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
      c.getContext('2d')!.drawImage(im, 0, 0, c.width, c.height); const out = c.toDataURL('image/png'); if (out.length * 0.75 < LOGO_MAX) return out;
    }
    throw new Error('large');
  } finally { URL.revokeObjectURL(url); }
}

/** A school chooses its name, logo and two colour codes, and sees at once how its pages will look. */
export default function BrandForm({ brand, school, schoolId, host }: { brand: Brand; school: string; schoolId?: number; host: string }) {
  const [state, run, wait] = useActionState<{ error?: string; ok?: string }, FormData>(saveBrandAction, {});
  const [name, setName] = useState(brand.name === school ? '' : brand.name), [color, setColor] = useState(brand.color ?? ''), [accent, setAccent] = useState(brand.accent ?? ''), [logo, setLogo] = useState(''), [err, setErr] = useState(''), [copied, setCopied] = useState(false);
  useEffect(() => { if (state.ok) setLogo(''); }, [state]);
  const c = hex(color), a = hex(accent), see: Brand = { name: name.trim() || school, code: brand.code, color: c, accent: a, logo: logo === 'remove' ? null : logo || brand.logo };
  const css = useMemo(() => c ? brandCss({ color: c, accent: a ?? VINC_ACCENT }, '.bf-see', false) : vincCss('.bf-see'), [c, a]), wrong = (!!color && !c) || (!!accent && !a), shown = surface(c ?? VINC_COLOR).bg;
  const pick = async (f?: File) => { if (!f) return; setErr(''); if (f.size > 8_000_000) return setErr('That picture is larger than 8 MB. Choose a smaller one.'); try { setLogo(await toPng(f)); } catch { setErr('That picture could not be read. Try a PNG or JPG.'); } };
  const address = `${host}/s/${brand.code.toLowerCase()}`;
  const Code = ({ id, title, help, value, set, base }: { id: string; title: string; help: string; value: string; set: (v: string) => void; base: string }) => (
    <div className="field"><label htmlFor={id}>{title}</label><div className="bf-code"><input type="color" aria-label={`${title}: pick`} value={(hex(value) ?? base).toLowerCase()} onChange={e => set(e.target.value.toUpperCase())} /><input className="input mono" id={id} value={value} maxLength={7} placeholder={base} spellCheck={false} autoComplete="off" onChange={e => set(e.target.value)} onBlur={() => { const h = hex(value); if (h) set(h); }} aria-invalid={!!value && !hex(value)} /></div><span className="help">{value && !hex(value) ? 'A code looks like #1D4FD7.' : help}</span></div>);
  return (
    <div className="bf">
      <form action={run} className="card stack" style={{ gap: 20 }}>
        {schoolId && <input type="hidden" name="schoolId" value={schoolId} />}<input type="hidden" name="logo" value={logo} /><input type="hidden" name="color" value={color} /><input type="hidden" name="accent" value={accent} />
        <div className="field"><b>Logo</b><div className="row"><Mark brand={see} size="big" /><div className="stack" style={{ gap: 6 }}><span className="row"><label className="btn small bf-file">Choose a picture<input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={e => { void pick(e.target.files?.[0]); e.target.value = ''; }} /></label>{see.logo && <button type="button" className="btn small quiet" onClick={() => setLogo('remove')}>Remove</button>}</span><span className="help small muted">PNG, JPG or SVG. A square logo looks best.</span></div></div>{err && <span className="small" role="alert" style={{ color: 'var(--bad)' }}>{err}</span>}</div>
        <div className="field"><label htmlFor="bf-name">Name at the top</label><input className="input" id="bf-name" name="name" value={name} maxLength={NAME_MAX} placeholder={school} onChange={e => setName(e.target.value)} /><span className="help">A short name fits best. Empty: the full school name.</span></div>
        <fieldset className="picks"><legend>Ready-made colours</legend><div className="bf-presets">{PRESETS.map(p => <button key={p.name} type="button" aria-pressed={c === p.color && a === p.accent} onClick={() => { setColor(p.color); setAccent(p.accent); }}><span aria-hidden="true"><i style={{ background: p.color }} /><i style={{ background: p.accent }} /></span>{p.name}</button>)}</div></fieldset>
        <div className="grid-2" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))' }}>{Code({ id: 'bf-color', title: 'Main colour', help: 'The menu, links and bars.', value: color, set: setColor, base: VINC_COLOR })}{Code({ id: 'bf-accent', title: 'Button colour', help: 'The main buttons.', value: accent, set: v => { setAccent(v); if (!color) setColor(VINC_COLOR); }, base: VINC_ACCENT })}</div>
        {c && shown !== c && <p className="small muted">We made your main colour a little darker ({shown}) behind text, so that everyone can read it.</p>}
        <div className="row"><button className="btn primary" disabled={wait || wrong}>{wait ? 'Saving…' : 'Save our brand'}</button>{(color || accent) && <button type="button" className="btn quiet" onClick={() => { setColor(''); setAccent(''); }}>Use the VINC colours</button>}</div>
        {state.error && <div className="alert error" role="alert">{state.error}</div>}{state.ok && <div className="alert ok" role="status">{state.ok}</div>}
      </form>
      <div className="stack" style={{ gap: 16, alignContent: 'start' }}>
        <style dangerouslySetInnerHTML={{ __html: css }} />
        <section className="bf-see" aria-label="Preview">
          <div className="bf-app">
            <div className="bf-side"><div className="side-home"><Mark brand={see} /><span>{see.name}</span></div><span className="on">🏠 Home</span><span>🎮 Play</span><span>🧠 Practice</span><span>🏆 League</span><div className="bf-pow"><Powered /></div></div>
            <div className="bf-page"><small className="eyebrow">Class 5 · Section A</small><h3>Hi Diya! Ready to code?</h3><div className="card"><b>Lesson 4: Loops</b><div className="bar"><span style={{ width: '60%' }} /></div><span className="btn primary small">▶ Play</span></div><p className="small"><u style={{ color: 'var(--amber-ink)' }}>See all lessons</u></p></div>
          </div>
        </section>
        <section className="card stack" style={{ gap: 8 }}><h2>Your own sign-in address</h2><p className="small muted">This page greets people with your logo and colours. Share it with teachers, students and parents. It is also on every login card.</p>
          <div className="code-line"><code style={{ fontSize: '1rem' }}>{address}</code><button type="button" className="btn small" onClick={() => { void navigator.clipboard?.writeText('https://' + address).then(() => setCopied(true)); }}>{copied ? 'Copied ✓' : 'Copy'}</button><a className="btn small quiet" href={`/s/${brand.code.toLowerCase()}`} target="_blank" rel="noopener">Open</a></div></section>
      </div>
    </div>
  );
}
