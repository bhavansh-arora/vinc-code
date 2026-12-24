'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { DEMO_GRADES, demoProfile } from '@/lib/demo';

/**
 * The tab bar of the shared sales demo. Plain links (not prefetched): each one switches the demo profile on
 * the server, then opens that person's page. No second login, and nothing can be changed.
 */
export default function DemoBar({ as }: { as: string | null }) {
  const path = usePathname();
  const group = demoProfile(as)?.group ?? null;
  const tab = path.startsWith('/assessments') ? 'assessments' : path.startsWith('/certificates') ? 'certificates' : path.startsWith('/cbse') || /^\/classes\/\d+\/cbse/.test(path) ? 'cbse' : path.startsWith('/teach/') || path === '/teach' || /^\/classes\/\d+\/help/.test(path) ? 'teach' : path.startsWith('/ai-lab') ? 'ailab' : path.startsWith('/league') ? 'league' : path === '/studio' ? 'studio' : path === '/demo' ? 'home' : group;
  const bar = useRef<HTMLDivElement>(null);
  // On narrower screens the bar scrolls: keep the chosen tab in sight.
  useEffect(() => { const b = bar.current, on = b?.querySelector<HTMLElement>('.demo-tab.on'); if (b && on) b.scrollLeft = Math.max(0, on.offsetLeft - b.offsetLeft - b.clientWidth / 2 + on.offsetWidth / 2); }, [tab, as]);
  const go = (key: string, next?: string) => `/demo/as/${key}${next ? `?next=${encodeURIComponent(next)}` : ''}`;
  const T = ({ id, href, children }: { id: string; href: string; children: React.ReactNode }) =>
    <a href={href} className={'demo-tab' + (tab === id ? ' on' : '')} aria-current={tab === id ? 'page' : undefined}>{children}</a>;
  return (
    <div className="demo-bar" role="navigation" aria-label="Demo views">
      <div className="demo-bar-inner">
        <span className="demo-pill" title="Shared demo account: you can look at everything, nothing can be changed">Demo · view only</span>
        <div className="demo-tabs" ref={bar}>
          <T id="home" href={go('home')}>Overview</T>
          <T id="school" href={go('school')}>🏫 School</T>
          <T id="teacher" href={go('teacher')}>👩‍🏫 Teacher</T>
          <span className={'demo-tab demo-group' + (tab === 'student' ? ' on' : '')}>
            🎒 Student
            {DEMO_GRADES.map(g => <a key={g} href={go(`student-${g}`)} className={'demo-class' + (as === `student-${g}` ? ' on' : '')} aria-label={`Student in Class ${g}`} aria-current={as === `student-${g}` ? 'page' : undefined}>{g}</a>)}
          </span>
          <T id="parent" href={go('parent')}>👪 Parent</T>
          <T id="assessments" href={go('teacher', '/assessments')}>📝 Assessments</T>
          <T id="certificates" href={go('school', '/certificates')}>🏅 Certificates</T>
          <T id="cbse" href={go('teacher', '/cbse')}>📘 CBSE</T>
          <T id="teach" href={go('teacher', '/teach')}>🧑‍🏫 Teacher kit</T>
          <T id="ailab" href={go('student-6', '/ai-lab')}>🤖 AI Lab</T>
          <T id="league" href={go('student-6', '/league')}>🏆 League</T>
          <T id="studio" href={go('student-5', '/studio')}>🎨 Studio</T>
        </div>
      </div>
    </div>
  );
}
