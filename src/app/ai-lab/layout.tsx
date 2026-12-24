import '@/app/cbse.css';
import '@/app/ailab.css';
import Shell from '@/components/Shell';
import { learner } from '@/lib/learn-access';

export default async function Layout({ children }: { children: React.ReactNode }) {
  const { user } = await learner();
  return <Shell user={user}>{children}</Shell>;
}
