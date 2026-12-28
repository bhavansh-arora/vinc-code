import type { Metadata } from 'next';
import ActionForm from '@/components/ActionForm';
import { Empty, Fold, when } from '@/components/ui';
import { requireRole } from '@/lib/auth';
import { q } from '@/lib/db';
import { mailConfigured } from '@/lib/mail';
import { TOPICS } from '@/lib/contact';
import { markHandledAction } from '../actions';

export const metadata: Metadata = { title: 'Messages' };

export default async function Messages() {
  await requireRole('admin');
  const msgs = q.all<{ id: number; topic: string; name: string; email: string; phone: string | null; school: string | null; message: string; created_at: string; email_status: string; email_error: string | null; handled_at: string | null }>(
    `SELECT * FROM contact_messages ORDER BY handled_at IS NOT NULL, created_at DESC LIMIT 200`);
  const open = msgs.filter(m => !m.handled_at), old = msgs.filter(m => m.handled_at);
  const card = (m: (typeof msgs)[number]) => (
    <section key={m.id} className="card stack" style={{ gap: 10 }}>
      <div className="spread"><div><h2>{m.name}</h2><p className="small muted">{TOPICS[m.topic] ?? m.topic} · {when(m.created_at)}{m.school ? ` · ${m.school}` : ''}</p></div>
        <div className="row"><a className="btn small primary" href={`mailto:${m.email}?subject=${encodeURIComponent('Re: ' + (TOPICS[m.topic] ?? 'Your message'))}`}>Reply</a>{m.phone && <a className="btn small" href={`tel:${m.phone.replace(/[^+\d]/g, '')}`}>Call</a>}
          {!m.handled_at && <ActionForm action={markHandledAction} submit="✓ Done" className="row" buttonClass="btn small quiet"><input type="hidden" name="id" value={m.id} /></ActionForm>}</div></div>
      <p style={{ whiteSpace: 'pre-wrap' }}>{m.message}</p>
      <p className="small muted">{m.email}{m.phone ? ` · ${m.phone}` : ''}</p>
      {m.email_error && <p className="small" style={{ color: 'var(--bad)' }}>The copy to your inbox failed: {m.email_error}</p>}
    </section>);
  return (
    <div className="stack">
      <div><h1>Messages</h1><p className="muted">From the contact form. {open.length ? `${open.length} waiting for you.` : ''}</p></div>
      {!mailConfigured() && <div className="alert info">Email is not set up on this server yet, so messages only appear here. See deploy/DEPLOY.md, section &ldquo;Email&rdquo;.</div>}
      {open.length ? open.map(card) : <Empty>No new messages.</Empty>}
      {old.length > 0 && <Fold title={`Done (${old.length})`}>{old.map(card)}</Fold>}
    </div>
  );
}
