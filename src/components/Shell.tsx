import Link from 'next/link';
import NavLinks, { type NavGroup } from './NavLinks';
import DemoBar from './DemoBar';
import Mark, { Powered } from './brand/Mark';
import { BrandProvider } from './brand/BrandCtx';
import { logoutAction } from '@/app/login/actions';
import { brandCss } from '@/lib/brand';
import { brandOf } from '@/lib/brand-db';
import { q } from '@/lib/db';
import { ROLE_HOME, ROLE_LABEL, type User } from '@/lib/types';

const L = (href: string, label: string, icon: string) => ({ href, label, icon });
const TEACHING = [L('/teach', 'Teacher kit', '🧑‍🏫'), L('/lessons', 'Lessons', '📖'), L('/assessments', 'Assessments', '📝'), L('/cbse', 'CBSE', '📘')];
const STUDENTS_DO = [L('/ai-lab', 'AI Lab', '🤖'), L('/studio', 'Studio', '🎨'), L('/league', 'League', '🏆'), L('/certificates', 'Certificates', '🏅')];

const NAV: Record<User['role'], NavGroup[]> = {
  admin: [{ links: [L('/admin', 'Home', '🏠'), L('/admin/add', 'Add a school', '➕'), L('/admin/messages', 'Messages', '✉️'), L('/admin/sales', 'Sales login', '🧭')] }, { title: 'What schools get', links: [...TEACHING, L('/league', 'League', '🏆')] }],
  school: [{ links: [L('/school', 'Home', '🏠'), L('/school/teachers', 'Teachers', '👩‍🏫'), L('/school/classes', 'Classes', '🎒'), L('/school/brand', 'Our brand', '🖌️')] }, { title: 'Teaching', links: TEACHING }, { title: 'Student work', links: STUDENTS_DO }],
  teacher: [{ links: [L('/teacher', 'My classes', '🎒')] }, { title: 'Teaching', links: TEACHING }, { title: 'Student work', links: STUDENTS_DO }],
  student: [{ links: [L('/student', 'Home', '🏠'), L('/play', 'Play', '🎮'), L('/practice', 'Practice', '🧠')] }, { title: 'Explore', links: [L('/learn', 'Think Lab', '🧩'), L('/ai-lab', 'AI Lab', '🤖'), L('/studio', 'Studio', '🎨'), L('/league', 'League', '🏆'), L('/game', 'Workshop', '🔧')] }],
  parent: [{ links: [L('/parent', 'My children', '👪')] }],
  sales: [{ links: [L('/demo', 'Demo guide', '🧭'), L('/play', 'Play the games', '🎮'), L('/learn', 'Think Lab', '🧩'), L('/ai-lab', 'AI Lab', '🤖'), L('/league', 'League', '🏆')] }]
};
const openMessages = () => q.get<{ n: number }>('SELECT COUNT(*) AS n FROM contact_messages WHERE handled_at IS NULL')!.n;

export default function Shell({ user, children }: { user: User; children: React.ReactNode }) {
  const brand = brandOf(user), css = brandCss(brand);
  const groups = user.role === 'admin' ? NAV.admin.map(g => ({ ...g, links: g.links.map(l => l.href === '/admin/messages' ? { ...l, count: openMessages() } : l) })) : NAV[user.role];
  return (
    <BrandProvider value={brand && { name: brand.name, code: brand.code }}>
      {css && <style dangerouslySetInnerHTML={{ __html: css }} />}
      {user.demo && <div className="shell-top"><DemoBar as={user.demo.as} /></div>}
      <div className={'app' + (user.demo ? ' demo' : '')}>
        <header className="side">
          <Link href={ROLE_HOME[user.role]} className="side-home"><Mark brand={brand} /><span>{brand?.name ?? 'VINC Code'}</span></Link>
          <NavLinks groups={groups}>
            <div className="who">
              <span><b>{user.name}</b><span className="role">{user.demo && user.role !== 'sales' ? `Viewing as ${ROLE_LABEL[user.role].toLowerCase()}` : ROLE_LABEL[user.role]}</span></span>
              <div className="who-links">{!user.readOnly && <Link href="/account">Password</Link>}<form action={logoutAction}><button>Log out</button></form></div>
            </div>
            {brand && <Powered />}
          </NavLinks>
        </header>
        <div className="app-page"><main className="container">{children}</main>{brand && <Powered foot />}</div>
      </div>
    </BrandProvider>
  );
}
