'use client';
import { useActionState } from 'react';
import LoginCards, { type Cred } from './LoginCards';

type State = { error?: string; ok?: string; creds?: Cred[] };
/** One button in a table that makes a new password for that person at once, and shows the new card on top of the page. */
export default function NewPassword({ action, field, id, name }: { action: (p: State, f: FormData) => Promise<State>; field: string; id: number; name: string }) {
  const [s, run, wait] = useActionState<State, FormData>(action, {});
  return (<>
    <form action={run} onSubmit={e => { if (!confirm(`Make a new password for ${name}? The old one stops working.`)) e.preventDefault(); }}><input type="hidden" name={field} value={id} /><button className="btn small quiet" disabled={wait} aria-label={`New password for ${name}`}>{wait ? 'Wait…' : '🔑 New password'}</button></form>
    {s.error && <span className="small" role="alert">{s.error}</span>}
    {s.creds && <div className="row-card" role="status"><LoginCards creds={s.creds} title="New login" /></div>}
  </>);
}
