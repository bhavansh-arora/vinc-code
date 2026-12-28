import Link from 'next/link';
import type { Metadata } from 'next';
import SchoolList from '@/components/SchoolList';
import { Empty, Stat, Todo } from '@/components/ui';
import { requireRole } from '@/lib/auth';
import { brandsOfAll } from '@/lib/brand-db';
import { schoolInvites, schoolsWithCounts } from '@/lib/data';
import { realTotals } from '@/lib/dash';
import { q } from '@/lib/db';

export const metadata: Metadata = { title: 'Admin' };

export default async function AdminHome() {
  const user = await requireRole('admin');
  const s = realTotals(), brands = brandsOfAll(), demo = new Set(q.all<{ id: number }>('SELECT id FROM schools WHERE demo > 0').map(x => x.id));
  const schools = schoolsWithCounts().map(x => ({ id: x.id, name: x.name, code: x.code, city: x.city, teachers: x.teachers, students: x.students, demo: demo.has(x.id), state: !x.active ? 'off' as const : x.students ? 'on' as const : 'setup' as const, brand: brands.get(x.id) ?? null })).sort((a, b) => Number(a.demo) - Number(b.demo));
  const waiting = schoolInvites().filter(i => !i.school_name), failed = waiting.filter(i => i.email_status === 'failed'), open = q.get<{ n: number }>('SELECT COUNT(*) AS n FROM contact_messages WHERE handled_at IS NULL')!.n;
  const setup = schools.filter(x => x.state === 'setup' && !x.demo);
  return (
    <div className="stack">
      <div className="page-head"><div><h1>Hello, {user.name.split(' ')[0] === 'VINC' ? 'VINC team' : user.name.split(' ')[0]}!</h1><p className="muted">Your schools, and what needs you today.</p></div><Link className="btn primary" href="/admin/add">+ Add a school</Link></div>
      <Todo title="Needs you now" done="Nothing is waiting. Well done!" items={[
        open > 0 && { icon: '✉️', title: `${open} new message${open === 1 ? '' : 's'}`, text: 'From the contact form', href: '/admin/messages', act: 'Read' },
        failed.length > 0 && { icon: '⚠️', title: `${failed.length} invitation email${failed.length === 1 ? '' : 's'} did not arrive`, text: failed.map(i => i.note).filter(Boolean).slice(0, 3).join(', '), href: '/admin/add#waiting', act: 'Send again' },
        ...setup.slice(0, 3).map(x => ({ icon: '🏫', title: `${x.name} has no students yet`, text: x.teachers ? `${x.teachers} teacher${x.teachers === 1 ? '' : 's'} joined. Call them and help them add their first class.` : 'No teachers yet either. Call them and help them start.', href: `/admin/schools/${x.id}`, act: 'Open', quiet: true })),
        waiting.length > failed.length && { icon: '📨', title: `${waiting.length - failed.length} invited school${waiting.length - failed.length === 1 ? ' has' : 's have'} not signed up yet`, href: '/admin/add#waiting', act: 'See', quiet: true }
      ]} />
      <div className="stats"><Stat label="Schools" value={s.schools} /><Stat label="Teachers" value={s.teachers} /><Stat label="Students" value={s.students} /><Stat label="Active this week" value={s.active} hint="students who signed in" /></div>
      <section className="card"><h2 style={{ marginBottom: 10 }}>Schools</h2>{schools.length ? <SchoolList rows={schools} /> : <Empty>No schools yet. Press “Add a school” to start.</Empty>}</section>
    </div>
  );
}
