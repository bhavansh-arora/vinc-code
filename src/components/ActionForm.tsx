'use client';
import { useActionState } from 'react';
import LoginCards, { type Cred } from './people/LoginCards';

type State = { error?: string; ok?: string; creds?: Cred[] };

/** A form bound to a server action that may return an error, a success message, or new login details. */
export default function ActionForm({ action, children, submit, className, cardsTitle, buttonClass = 'btn primary', busy = 'Working…', disabled }: {
  action: (prev: State, form: FormData) => Promise<State>;
  children?: React.ReactNode;
  submit: string;
  className?: string;
  cardsTitle?: string;
  buttonClass?: string;
  busy?: string;
  disabled?: boolean;
}) {
  const [state, run, pending] = useActionState<State, FormData>(action, {});
  return (
    <div className="stack" style={{ gap: 12 }}>
      <form action={run} className={className ?? 'stack'} style={className ? undefined : { gap: 12 }}>
        {children}
        <div><button className={buttonClass} disabled={pending || disabled}>{pending ? busy : submit}</button></div>
      </form>
      {state.error && <div className="alert error" role="alert">{state.error}</div>}
      {state.ok && <div className="alert ok" role="status">{state.ok}</div>}
      {state.creds && state.creds.length > 0 && <LoginCards creds={state.creds} title={cardsTitle} />}
    </div>
  );
}
