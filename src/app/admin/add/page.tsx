import type { Metadata } from 'next';
import ActionForm from '@/components/ActionForm';
import { Empty, Fold, when } from '@/components/ui';
import { requireRole } from '@/lib/auth';
import { schoolInvites } from '@/lib/data';
import { createSchoolAction, issueSchoolIdAction, resendOnboardingAction } from '../actions';

export const metadata: Metadata = { title: 'Add a school' };

export default async function AddSchool() {
  await requireRole('admin');
  const invites = schoolInvites(), waiting = invites.filter(i => !i.school_name), used = invites.filter(i => i.school_name);
  return (
    <div className="stack">
      <div className="page-head"><div><h1>Add a school</h1><p className="muted">Two ways. Most schools should get an invitation.</p></div></div>
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <section className="card stack" style={{ gap: 14 }}><div><div className="eyebrow">Recommended</div><h2>📨 Invite them by email</h2><p className="small muted">They get an email with a School ID and a link. The school fills in the rest and chooses its own password.</p></div>
          <ActionForm action={issueSchoolIdAction} submit="Send the invitation" busy="Sending…">
            <div className="field"><label htmlFor="note">Name of the school</label><input className="input" id="note" name="note" maxLength={60} required placeholder="Sunflower Public School, Hubballi" /></div>
            <div className="field"><label htmlFor="inviteEmail">School&apos;s email</label><input className="input" id="inviteEmail" name="email" type="email" maxLength={80} required placeholder="principal@school.edu.in" /></div>
          </ActionForm></section>
        <section className="card stack" style={{ gap: 14 }}><div><div className="eyebrow">You do it for them</div><h2>🏫 Set it up yourself</h2><p className="small muted">You get a login card for the school at once. The school chooses a new password at the first sign-in.</p></div>
          <ActionForm action={createSchoolAction} submit="Create the school" cardsTitle="School login">
            <div className="field"><label htmlFor="name">Name of the school</label><input className="input" id="name" name="name" required /></div>
            <div className="form-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))' }}><div className="field"><label htmlFor="code">Short code</label><input className="input" id="code" name="code" placeholder="DPS" required maxLength={8} /></div><div className="field"><label htmlFor="city">City</label><input className="input" id="city" name="city" /></div></div>
            <p className="small muted">Every username starts with the code, like dps-aaravk.</p>
            <div className="field"><label htmlFor="adminName">Who runs it at the school?</label><input className="input" id="adminName" name="adminName" required placeholder="Full name" /></div>
          </ActionForm></section>
      </div>
      <section className="card" id="waiting"><h2>Invited, not signed up yet</h2>
        {waiting.length ? <ul className="slist plain">{waiting.map(i => <li key={i.code}><div><span className="slist-name"><b>{i.note ?? 'A school'}</b><span className="small muted">{i.email ?? 'no email yet'} · invited {when(i.created_at)} · School ID <span className="mono">{i.code}</span></span></span>
          <span className={'badge ' + (i.email_status === 'sent' ? 'good' : i.email_status === 'failed' ? 'bad' : 'plain')} title={i.email_error ?? ''}>{i.email_status === 'sent' ? `email sent ${when(i.email_sent_at)}` : i.email_status === 'failed' ? 'email failed' : 'email not sent'}</span>
          <details className="invite-resend"><summary className="small">{i.email ? 'Send again' : 'Email it'}</summary><ActionForm action={resendOnboardingAction} submit="Send" buttonClass="btn small primary"><input type="hidden" name="code" value={i.code} /><input className="input" name="email" type="email" maxLength={80} defaultValue={i.email ?? ''} placeholder="school@example.com" aria-label={`Email for ${i.code}`} required={!i.email} /></ActionForm></details></div></li>)}</ul> : <Empty>Every invited school has signed up.</Empty>}
        {used.length > 0 && <div style={{ marginTop: 14 }}><Fold title={`Signed up with an invitation (${used.length})`}><ul className="slist plain">{used.map(i => <li key={i.code}><div><span className="slist-name"><b>{i.school_name}</b><span className="small muted">{i.email ?? ''} <span className="mono">{i.code}</span></span></span><span className="badge good">signed up {when(i.used_at)}</span></div></li>)}</ul></Fold></div>}</section>
    </div>
  );
}
