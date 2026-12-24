import Link from 'next/link';
import VincArt from './VincArt';
import NavLinks from './NavLinks';
import DemoBar from './DemoBar';
import { logoutAction } from '@/app/login/actions';
import { ROLE_HOME, ROLE_LABEL, type User } from '@/lib/types';

const NAV: Record<User['role'], { href: string; label: string }[]> = {
  admin: [{ href: '/admin', label: 'Overview' }, { href: '/admin/messages', label: 'Messages' }, { href: '/teach', label: 'Teacher kit' }, { href: '/lessons', label: 'Lessons' }, { href: '/league', label: 'League' }, { href: '/assessments', label: 'Assessments' }, { href: '/cbse', label: 'CBSE' }],
  school: [{ href: '/school', label: 'Overview' }, { href: '/teach', label: 'Teacher kit' }, { href: '/lessons', label: 'Lessons' }, { href: '/ai-lab', label: 'AI Lab' }, { href: '/league', label: 'League' }, { href: '/studio', label: 'Studio' }, { href: '/assessments', label: 'Assessments' }, { href: '/certificates', label: 'Certificates' }, { href: '/cbse', label: 'CBSE' }],
  teacher: [{ href: '/teacher', label: 'Classes' }, { href: '/teach', label: 'Teacher kit' }, { href: '/lessons', label: 'Lessons' }, { href: '/ai-lab', label: 'AI Lab' }, { href: '/league', label: 'League' }, { href: '/studio', label: 'Studio' }, { href: '/assessments', label: 'Assessments' }, { href: '/certificates', label: 'Certificates' }, { href: '/cbse', label: 'CBSE' }],
  student: [{ href: '/student', label: 'Dashboard' }, { href: '/play', label: 'Play' }, { href: '/practice', label: 'Practice' }, { href: '/learn', label: 'Think Lab' }, { href: '/ai-lab', label: 'AI Lab' }, { href: '/league', label: 'League' }, { href: '/studio', label: 'Studio' }, { href: '/game', label: 'Workshop' }],
  parent: [{ href: '/parent', label: 'My children' }],
  sales: [{ href: '/demo', label: 'Demo guide' }, { href: '/play', label: 'Play the games' }, { href: '/learn', label: 'Think Lab' }, { href: '/ai-lab', label: 'AI Lab' }, { href: '/league', label: 'League' }]
};

export default function Shell({ user, children }: { user: User; children: React.ReactNode }) {
  const header = (
    <header className="topbar">
      <div className="topbar-inner">
        <Link href={ROLE_HOME[user.role]} className="brand"><VincArt label="" /> VINC Code</Link>
        <NavLinks links={NAV[user.role]} />
        <div className="who">
          <span><span className="role">{user.demo && user.role !== 'sales' ? `Viewing as ${ROLE_LABEL[user.role]}` : ROLE_LABEL[user.role]}</span><br />{user.name}</span>
          {!user.readOnly && <Link className="btn small quiet" href="/account">Password</Link>}
          <form action={logoutAction}><button className="btn small">Log out</button></form>
        </div>
      </div>
    </header>
  );
  return (
    <>
      {user.demo ? <div className="shell-top"><DemoBar as={user.demo.as} />{header}</div> : header}
      <main className="container">{children}</main>
    </>
  );
}
