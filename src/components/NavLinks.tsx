'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export interface NavGroup { title?: string; links: { href: string; label: string; icon: string; count?: number }[] }

/** The menu. On a phone it opens with a button. */
export default function NavLinks({ groups, children }: { groups: NavGroup[]; children: React.ReactNode }) {
  const path = usePathname(), [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [path]);
  // The most exact link wins, so /ai-lab/gate lights up "AI Lab" and /admin/messages does not light up "Home".
  const links = groups.flatMap(g => g.links), best = links.filter(l => path === l.href || path.startsWith(l.href + '/')).sort((a, b) => b.href.length - a.href.length)[0]?.href;
  const item = (l: NavGroup['links'][number]) => {
    const inner = <><i aria-hidden="true">{l.icon}</i>{l.label}{!!l.count && <span className="nav-count" aria-label={`${l.count} new`}>{l.count}</span>}</>, on = l.href === best ? 'page' as const : undefined;
    // The Studio is really loaded, not swapped in: only then does the browser allow the camera there (next.config.ts).
    return l.href === '/studio' ? <a key={l.href} href={l.href} aria-current={on}>{inner}</a> : <Link key={l.href} href={l.href} aria-current={on}>{inner}</Link>;
  };
  return (<>
    <button type="button" className="side-toggle" aria-expanded={open} aria-controls="side-menu" onClick={() => setOpen(!open)}>{open ? '✕ Close' : '☰ Menu'}</button>
    <div id="side-menu" className={'side-menu' + (open ? ' open' : '')}>
      <nav className="nav" aria-label="Main">{groups.map((g, i) => [g.title && <span key={'t' + i} className="nav-title">{g.title}</span>, ...g.links.map(item)])}</nav>
      {children}
    </div>
  </>);
}
