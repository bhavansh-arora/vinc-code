'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function NavLinks({ links }: { links: { href: string; label: string }[] }) {
  const path = usePathname();
  // The most exact link wins, so /ai-lab/gate lights up "AI Lab" and /admin/messages does not light up "Overview".
  const best = links.filter(l => path === l.href || path.startsWith(l.href + '/')).sort((a, b) => b.href.length - a.href.length)[0]?.href;
  return (
    <nav className="nav" aria-label="Main">
      {links.map(l => {
        const active = l.href === best;
        return <Link key={l.href} href={l.href} aria-current={active ? 'page' : undefined}>{l.label}</Link>;
      })}
    </nav>
  );
}
