'use client';
import { Children, useEffect, useRef, useState } from 'react';

/** One part of a long page at a time. All parts are on the page, so a link like #ai-lab opens the tab that holds it. */
export default function Tabs({ tabs, label, children }: { tabs: { id: string; label: string; count?: number | null }[]; label: string; children: React.ReactNode }) {
  const [on, setOn] = useState(0), box = useRef<HTMLDivElement>(null), parts = Children.toArray(children), bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const open = () => { const id = decodeURIComponent(location.hash.slice(1)); if (!id) return; const byId = tabs.findIndex(t => t.id === id), i = byId >= 0 ? byId : [...box.current!.querySelectorAll(':scope > [role=tabpanel]')].findIndex(p => p.querySelector(`#${CSS.escape(id)}`)); if (i >= 0) { setOn(i); requestAnimationFrame(() => { const el = byId >= 0 ? bar.current : document.getElementById(id); if (el instanceof HTMLDetailsElement) el.open = true; el?.scrollIntoView({ block: 'start' }); }); } };
    open(); addEventListener('hashchange', open); return () => removeEventListener('hashchange', open);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const go = (i: number, focus = false) => { setOn(i); history.replaceState(history.state, '', '#' + tabs[i].id); if (focus) (bar.current!.children[i] as HTMLElement).focus(); };
  return (
    <div className="stack tabs" ref={box}>
      <div className="tabbar" role="tablist" aria-label={label} ref={bar} onKeyDown={e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); go((on + d + tabs.length) % tabs.length, true); } }}>
        {tabs.map((t, i) => <button key={t.id} type="button" role="tab" id={`tab-${t.id}`} aria-controls={`part-${t.id}`} aria-selected={on === i} tabIndex={on === i ? 0 : -1} onClick={() => go(i)}>{t.label}{t.count != null && <span>{t.count}</span>}</button>)}
      </div>
      {parts.map((p, i) => <div key={tabs[i]?.id ?? i} role="tabpanel" id={`part-${tabs[i]?.id}`} aria-labelledby={`tab-${tabs[i]?.id}`} className="stack" hidden={on !== i}>{p}</div>)}
    </div>
  );
}
