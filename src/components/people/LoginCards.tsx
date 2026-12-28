'use client';
import { useEffect, useState } from 'react';
import { useBrand } from '@/components/brand/BrandCtx';

export interface Cred { name: string; username: string; password: string; note?: string }
const cell = (s: string) => `"${(/^[=+\-@\t]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`;

/** New logins, shown once: print them as cards, or save them as a list for Excel. */
export default function LoginCards({ creds, title }: { creds: Cred[]; title?: string }) {
  const brand = useBrand(), [host, setHost] = useState('');
  useEffect(() => { setHost(location.host); }, []);
  const at = brand ? `${host}/s/${brand.code.toLowerCase()}` : `${host}/login`;
  const print = () => { const b = document.body, done = () => { b.classList.remove('only-cards'); removeEventListener('afterprint', done); }; b.classList.add('only-cards'); addEventListener('afterprint', done); window.print(); };
  const save = () => { const rows = [['Name', 'Class', 'Username', 'Password', 'Sign in at'], ...creds.map(c => [c.name, c.note ?? '', c.username, c.password, at])], a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv' })); a.download = 'vinc-code-logins.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  return (
    <div className="stack" style={{ gap: 10 }}>
      <div className="spread no-print"><strong>{title ?? 'Login details'}: shown only once. Print or save {creds.length === 1 ? 'it' : 'them'} now.</strong>
        <span className="row"><button type="button" className="btn small primary" onClick={print}>🖨️ Print {creds.length === 1 ? 'the card' : `${creds.length} cards`}</button><button type="button" className="btn small" onClick={save}>⬇️ Save for Excel</button></span></div>
      <div className="cards-print">
        {creds.map(c => (
          <div className="login-card" key={c.username}>
            <span className="eyebrow">{brand?.name ?? 'VINC Code'}{c.note ? ` · ${c.note}` : ''}</span>
            <span className="name">{c.name}</span>
            <span className="cred">Username: <b>{c.username}</b></span>
            <span className="cred">Password: <b>{c.password}</b></span>
            <span className="small muted">Sign in at {at}{brand ? <><br />Powered by VINC Lab</> : null}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
