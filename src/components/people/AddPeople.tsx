'use client';
import { useActionState, useEffect, useMemo, useState } from 'react';
import { addStudentsAction, addTeachersAction } from '@/app/people-actions';
import { ROSTER_MAX, letterOf, readRoster, type Line, type Sec } from '@/lib/roster';
import LoginCards, { type Cred } from './LoginCards';

export interface SecInfo extends Sec { teacher: string | null }
type State = { error?: string; ok?: string; creds?: Cred[] };
const label = (s: Sec) => s.name.startsWith(String(s.grade)) ? s.name : `${s.grade}-${s.name}`;

/** Logins for one or many people in one go. `section` fixes the class; `canMake` lets a school make new sections on the way. */
export default function AddPeople({ kind, sections, section, canMake = false, known = [] }: { kind: 'teacher' | 'student'; sections: SecInfo[]; section?: SecInfo; canMake?: boolean; known?: string[] }) {
  const teacher = kind === 'teacher', [state, run, wait] = useActionState<State, FormData>(teacher ? addTeachersAction : addStudentsAction, {});
  const [many, setMany] = useState(!teacher), [text, setText] = useState(''), [name, setName] = useState(''), [picked, setPicked] = useState<string[]>([]), [extra, setExtra] = useState<string[]>([]), [grade, setGrade] = useState('3'), [letter, setLetter] = useState(''), [cls, setCls] = useState(''), [err, setErr] = useState('');
  useEffect(() => { if (state.ok) { setText(''); setName(''); setPicked([]); setExtra([]); } }, [state]);
  const into = section ?? sections.find(s => String(s.id) === cls), list = many ? text : name.trim() ? [name.replace(/[,;\t\n\d]/g, ' '), ...picked].join(', ') : '';
  const lines = useMemo(() => readRoster(list, sections).map((l): Line => teacher ? l : into ? { ...l, classes: [], problem: l.problem?.includes('name') ? l.problem : null }
    : { ...l, problem: l.problem ?? (l.classes.length > 1 ? 'A student has only one class.' : !l.classes.length ? 'Write the class after the name, or choose one class above.' : !canMake && !l.classes[0].id ? `${l.classes[0].label} is not one of your classes.` : null) }), [list, sections, teacher, into, canMake]);
  const bad = lines.filter(l => l.problem), who = (n: number) => `${n} ${kind}${n === 1 ? '' : 's'}`, isKnown = (n: string) => teacher && known.some(k => k.toLowerCase() === n.toLowerCase()), fresh = lines.filter(l => !isKnown(l.name)).length;
  const made = [...new Set(lines.flatMap(l => l.classes.filter(c => !c.id).map(c => c.label)))], moves = teacher ? lines.flatMap(l => l.classes.flatMap(c => { const t = sections.find(s => s.id === c.id)?.teacher; return t && t.toLowerCase() !== l.name.toLowerCase() ? [`${c.label} moves from ${t} to ${l.name}`] : []; })) : [];
  const toggle = (l: string) => setPicked(p => p.includes(l) ? p.filter(x => x !== l) : [...p, l]);
  const open = async (f?: File) => { if (!f) return; if (/\.(xlsx?|ods|numbers)$/i.test(f.name)) return setErr('Open that file, copy the columns with the names and classes, and paste them here. Or save it as CSV first.'); if (f.size > 500_000) return setErr('That file is too large.'); setErr(''); setText((await f.text()).replace(/^\ufeff/, '')); };
  return (
    <div className="stack ap" style={{ gap: 14 }}>
      {teacher && <div className="seg" role="group" aria-label="How many teachers">{[['One teacher', false], ['Many at once', true]].map(([t, v]) => <button key={String(t)} type="button" aria-pressed={many === v} onClick={() => setMany(v as boolean)}>{t as string}</button>)}</div>}
      <form action={run} className="stack" style={{ gap: 14 }}>
        <input type="hidden" name="list" value={list} />{into && <input type="hidden" name="sectionId" value={into.id} />}
        {!many ? <>
          <div className="field"><label htmlFor="ap-name">Teacher&apos;s name</label><input className="input" id="ap-name" value={name} maxLength={60} placeholder="Meera Iyer" autoComplete="off" onChange={e => setName(e.target.value)} /></div>
          <fieldset className="picks"><legend>Which classes?</legend>
            <div className="chips">{[...sections.map(s => ({ l: label(s), t: s.teacher })), ...extra.map(l => ({ l, t: null }))].map(x => <label key={x.l} className="chip"><input type="checkbox" checked={picked.includes(x.l)} onChange={() => toggle(x.l)} /><b>{x.l}</b>{x.t && <small>{x.t.split(' ')[0]} now</small>}</label>)}
              {canMake && <span className="chip-new"><select className="input" aria-label="Class of the new section" value={grade} onChange={e => setGrade(e.target.value)}>{[3, 4, 5, 6, 7, 8].map(g => <option key={g} value={g}>Class {g}</option>)}</select><input className="input" aria-label="New section, like A" placeholder="A" maxLength={12} value={letter} onChange={e => setLetter(e.target.value.replace(/[^A-Za-z]/g, '').toUpperCase())} />
                <button type="button" className="btn small" disabled={!letter} onClick={() => { const l = sections.find(s => s.grade === Number(grade) && letterOf(s.grade, s.name) === letter), n = l ? label(l) : `${grade}-${letter}`; if (!l && !extra.includes(n)) setExtra([...extra, n]); if (!picked.includes(n)) setPicked([...picked, n]); setLetter(''); }}>+ New section</button></span>}</div></fieldset>
        </> : <>
          {!teacher && !section && <div className="field" style={{ maxWidth: 340 }}><label htmlFor="ap-cls">Which class?</label><select className="input" id="ap-cls" value={cls} onChange={e => setCls(e.target.value)}><option value="">The class is in my list</option>{sections.map(s => <option key={s.id} value={s.id}>All go to {label(s)}</option>)}</select></div>}
          <div className="field"><label htmlFor={'ap-list-' + kind}>{teacher ? 'Teachers and their classes' : into ? `Students of ${label(into)}` : 'Students and their class'}</label>
            <textarea className="input" id={'ap-list-' + kind} value={text} rows={7} spellCheck={false} onChange={e => setText(e.target.value)} placeholder={teacher ? 'Meera Iyer, 3-A, 4-A\nRohan Das, 6-B' : into ? 'Aarav Kumar\nDiya Sharma\nKabir Singh' : 'Aarav Kumar, 3-A\nDiya Sharma, 3-A\nZara Khan, 6-B'} />
            <span className="help">One {kind} on each line. You can copy the columns from Excel or Google Sheets and paste them here, or <label className="ap-file">open a CSV file<input type="file" accept=".csv,.txt,.tsv,.xlsx,.xls,text/csv,text/plain" onChange={e => { void open(e.target.files?.[0]); e.target.value = ''; }} /></label>.</span></div>
        </>}
        {err && <div className="alert error" role="alert">{err}</div>}
        {lines.length > 0 && (many || moves.length > 0 || made.length > 0 || isKnown(lines[0].name)) && <div className="ap-see" aria-live="polite">
          {many && <p><b>{who(lines.length)}</b>{!teacher && !into && !bad.length ? `: ${Object.entries(lines.reduce<Record<string, number>>((m, l) => { const k = l.classes[0].label; m[k] = (m[k] ?? 0) + 1; return m; }, {})).map(([k, n]) => `${n} in ${k}`).join(', ')}` : ''}</p>}
          {many && teacher && <ul>{lines.slice(0, 12).map((l, i) => <li key={i}>{l.name}: {l.classes.map(c => c.label).join(', ') || 'no class yet'}</li>)}{lines.length > 12 && <li>and {lines.length - 12} more</li>}</ul>}
          {bad.length > 0 && <ul className="bad">{bad.slice(0, 5).map((l, i) => <li key={i}><b>{l.name}</b>: {l.problem}</li>)}{bad.length > 5 && <li>and {bad.length - 5} more</li>}</ul>}
          {made.length > 0 && <p>✨ New {made.length === 1 ? 'section' : 'sections'}: {made.join(', ')}</p>}
          {moves.map(m => <p key={m}>↪ {m}</p>)}
          {teacher && lines.filter(l => isKnown(l.name)).map(l => <p key={l.name}>👤 {l.name} has a login already and only gets the classes.</p>)}
        </div>}
        {lines.length > ROSTER_MAX && <div className="alert error" role="alert">Add up to {ROSTER_MAX} at a time.</div>}
        <div><button className="btn primary" disabled={wait || !lines.length || !!bad.length || lines.length > ROSTER_MAX}>{wait ? 'Creating…' : !lines.length ? `Create ${teacher ? 'the login' : 'logins'}` : !fresh ? 'Give them the classes' : `Create ${fresh === 1 ? 'the login' : `${fresh} logins`}`}</button></div>
      </form>
      {state.error && <div className="alert error" role="alert">{state.error}</div>}
      {state.ok && <div className="alert ok" role="status">{state.ok}</div>}
      {state.creds && state.creds.length > 0 && <LoginCards creds={state.creds} title={teacher ? 'Teacher logins' : 'Student logins'} />}
    </div>
  );
}
