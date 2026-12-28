import type { Metadata } from 'next';
import ActionForm from '@/components/ActionForm';
import { when } from '@/components/ui';
import { requireRole } from '@/lib/auth';
import { q } from '@/lib/db';
import { DEMO_USERNAME } from '@/lib/demo';
import { setSalesPasswordAction } from '../actions';

export const metadata: Metadata = { title: 'Sales login' };

export default async function SalesLogin() {
  await requireRole('admin');
  const u = q.get<{ username: string; last_login_at: string | null }>("SELECT username, last_login_at FROM users WHERE username = ? AND role = 'sales'", DEMO_USERNAME);
  return (
    <div className="stack">
      <div><h1>Sales login</h1><p className="muted">Your team shows VINC Code to schools with this shared login. It can look at everything in the demo school and change nothing.</p></div>
      {u ? <section className="card stack" style={{ gap: 16, maxWidth: 560 }}>
        <p>User ID <b className="mono">{u.username}</b><br /><span className="small muted">Last sign-in: {when(u.last_login_at)}</span></p>
        <ActionForm action={setSalesPasswordAction} submit="Change the password" busy="Changing…" cardsTitle="New sales login">
          <div className="field"><label htmlFor="password">New password</label><input className="input mono" id="password" name="password" required minLength={8} maxLength={60} autoComplete="off" autoCapitalize="none" spellCheck={false} /><span className="help">At least 8 characters. You can see it while you type, because you share it with your team.</span></div>
        </ActionForm>
        <p className="small muted">The old password stops working at once, and everyone who uses it now is signed out.</p>
      </section> : <div className="alert info">The sales login is switched off on this server (SALES_DEMO=off).</div>}
    </div>
  );
}
