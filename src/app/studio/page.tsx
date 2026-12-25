import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import ActionForm from '@/components/ActionForm';
import CrewArt from '@/components/CrewArt';
import Shell from '@/components/Shell';
import { Empty, when } from '@/components/ui';
import { IDEAS } from '@/data/studioIdeas';
import { requireRole } from '@/lib/auth';
import { gradeOf } from '@/lib/cbse';
import type { CharId } from '@/lib/crew';
import { getSection } from '@/lib/data';
import { KINDS, KIND_ICON, KIND_NAME, REACTIONS, STATUS_WORD, type Kind } from '@/lib/studio';
import { className, face, gallery, isLive, itemsOf, readData, sharedFirst, studioSections, waitingIn, type Card, type ItemRow } from '@/lib/studio-db';
import type { User } from '@/lib/types';
import { deleteAction, unshareAction } from './actions';

export const metadata: Metadata = { title: 'Vinc Studio' };

const PITCH: Record<Kind, { title: string; text: string }> = {
  level: { title: 'Make a level', text: 'Build a board, hide the sparks, and set a coding puzzle.' },
  story: { title: 'Make a story', text: 'Put the crew on stage and write what happens.' },
  game: { title: 'Make a game', text: 'Draw a map, pick your characters, and write the rules. You can even steer it with an AI that you trained.' }
};

export default async function StudioPage({ searchParams }: { searchParams: Promise<{ show?: string; class?: string }> }) {
  const user = await requireRole('student', 'teacher', 'school', 'admin', 'sales'), sp = await searchParams;
  if (user.role === 'sales') redirect('/demo/as/student-5?next=/studio');
  if (user.role === 'admin') redirect('/admin');
  return <Shell user={user}><div className="stack studio">{user.role === 'student' ? <Student user={user} show={sp.show} /> : <Staff user={user} pick={Number(sp.class)} />}</div></Shell>;
}

const Art = ({ theme, art, kind }: { theme: string; art: string; kind: Kind }) => <span className={'sc-art gm-theme-' + theme}><CrewArt id={art as CharId} still label="" /><i>{KIND_ICON[kind]}</i></span>;

function CardView({ c, staff }: { c: Card; staff?: boolean }) {
  return (
    <Link href={`/studio/${c.id}${staff ? '?v=live' : ''}`} className="sc">
      <Art theme={c.theme} art={c.art} kind={c.kind} />
      <span className="sc-body"><b>{c.title}</b><span className="small muted">by {c.mine ? 'you' : staff ? c.author : sharedFirst(c.author)}{c.remixOf ? `, from ${c.remixOf}’s idea` : ''}</span>
        <span className="sc-foot">{REACTIONS.filter(r => c.reactions[r.id]).map(r => <span key={r.id} title={r.name}>{r.icon} {c.reactions[r.id]}</span>)}{!Object.keys(c.reactions).length && <span className="muted">{c.done ? `${c.done} finished it` : 'New'}</span>}{c.mineDone && <span className="sc-done">{c.mineStars ? '★'.repeat(c.mineStars) : '✓'}</span>}</span></span>
    </Link>
  );
}

function Student({ user, show }: { user: User; show?: string }) {
  const grade = gradeOf(user), section = user.sectionId ? getSection(user.sectionId) : undefined, mine = itemsOf(user.id), all = section ? gallery(section.id, user.id) : [];
  const kind = KINDS.includes(show as Kind) ? show as Kind : null, cards = kind ? all.filter(c => c.kind === kind) : all;
  return (<>
    <section className="st-hero"><div><div className="eyebrow">Vinc Studio</div><h1>What will you make today?</h1><p>Make it, try it, then share it with your class. Your teacher looks at it first.</p></div><CrewArt id="nova" className="st-hero-art" label="" /></section>
    <section className="mk-grid">{KINDS.map(k => (
      <article key={k} className={'mk mk-' + k}><span className="mk-icon" aria-hidden="true">{KIND_ICON[k]}</span><h2>{PITCH[k].title}</h2><p>{PITCH[k].text}</p>
        <Link className="btn primary" href={`/studio/make/${k}`}>Start empty</Link>
        <div className="mk-ideas"><span className="small">Or start from an idea:</span>{IDEAS[k].filter(i => !i.code || grade >= 5).map(i => <Link key={i.id} href={`/studio/make/${k}?idea=${i.id}`} title={i.blurb}>{k === 'game' && 'ai' in i.data ? '🧠 ' : ''}{i.title}</Link>)}</div></article>))}
    </section>
    <section className="card"><div className="card-head"><h2>My creations</h2><span className="small muted">{mine.length ? `${mine.length} so far` : ''}</span></div>
      {mine.length ? <ul className="my-list">{mine.map(i => <MyItem key={i.id} i={i} />)}</ul> : <Empty>Nothing here yet. Pick one above and start making!</Empty>}</section>
    <section className="card"><div className="card-head"><h2>Made in {section ? className(section) : 'your class'}</h2>
      {all.length > 0 && <nav className="sc-filter" aria-label="Show">{[null, ...KINDS].map(k => <Link key={k ?? 'all'} href={k ? `/studio?show=${k}` : '/studio'} className={kind === k ? 'on' : ''} aria-current={kind === k ? 'page' : undefined} scroll={false}>{k ? `${KIND_NAME[k] === 'Story' ? 'Stories' : KIND_NAME[k] + 's'}` : 'All'}</Link>)}</nav>}</div>
      {cards.length ? <div className="sc-grid">{cards.map(c => <CardView key={c.id} c={c} />)}</div> : <Empty>{section ? 'Nothing is shared here yet. Yours could be the first!' : 'You are not in a class yet. You can still make things; ask your teacher to add you so you can share them.'}</Empty>}</section>
  </>);
}

function MyItem({ i }: { i: ItemRow }) {
  const live = isLive(i), newer = live && i.status !== 'live', state = live && !newer ? 'live' : i.status;
  return (
    <li><Link href={`/studio/${i.id}${i.status === 'sent' ? '' : '/edit'}`} className="my-open"><Art {...face(i.kind, readData(i.kind, i.data))} kind={i.kind} /><span><b>{i.title || 'No name yet'}</b><span className="small muted">{KIND_NAME[i.kind]} · changed {when(i.updated_at)}</span></span></Link>
      <span className={'my-state ' + state}>{newer && i.status === 'draft' ? 'Shared, with changes not sent yet' : newer ? `${STATUS_WORD[i.status]} (old version is shared)` : live ? STATUS_WORD.live : i.status === 'live' ? STATUS_WORD.draft : STATUS_WORD[i.status]}</span>
      {i.status === 'returned' && i.feedback && <p className="my-note"><b>Your teacher says:</b> {i.feedback}</p>}
      <span className="my-acts">{live && <Link className="btn small" href={`/studio/${i.id}?v=live`}>See it</Link>}
        <details><summary className="btn small quiet" aria-label={`More for ${i.title || 'this'}`}>⋯</summary><div>{live && <ActionForm action={unshareAction} submit="Stop sharing" buttonClass="btn small"><input type="hidden" name="id" value={i.id} /></ActionForm>}<ActionForm action={deleteAction} submit="Delete for ever" buttonClass="btn small danger"><input type="hidden" name="id" value={i.id} /></ActionForm></div></details></span></li>
  );
}

function Staff({ user, pick }: { user: User; pick: number }) {
  const sections = studioSections(user), waiting = waitingIn(sections.map(s => s.id)), cur = sections.find(s => s.id === pick) ?? sections[0], cards = cur ? gallery(cur.id, 0) : [];
  const place = (id: number | null) => { const s = sections.find(x => x.id === id); return s ? className(s) : ''; };
  return (<>
    <div><div className="eyebrow">Vinc Studio</div><h1>Made by your students</h1><p className="muted">Students make levels, stories and games. Nothing is shown to classmates until you have looked at it and said yes.</p></div>
    <section className="card"><div className="card-head"><h2>Waiting for you</h2><span className={'badge' + (waiting.length ? '' : ' plain')}>{waiting.length}</span></div>
      {waiting.length ? <ul className="my-list">{waiting.map(i => <li key={i.id}><Link href={`/studio/${i.id}`} className="my-open"><Art {...face(i.kind, readData(i.kind, i.data))} kind={i.kind} /><span><b>{i.title}</b><span className="small muted">{KIND_NAME[i.kind]} by {i.author} · {place(i.section_id)}{i.live_data ? ' · new version' : ''}</span></span></Link><span className="small muted">sent {when(i.sent_at)}</span><span className="my-acts"><Link className="btn small primary" href={`/studio/${i.id}`}>Look at it</Link></span></li>)}</ul>
        : <Empty>All done. New work from your students shows up here.</Empty>}</section>
    {sections.length > 0 && cur && <section className="card"><div className="card-head"><h2>On show in {className(cur)}</h2>
      {sections.length > 1 && <nav className="sc-filter" aria-label="Class">{sections.map(s => <Link key={s.id} href={`/studio?class=${s.id}`} className={s.id === cur.id ? 'on' : ''} aria-current={s.id === cur.id ? 'page' : undefined} scroll={false}>{s.name}</Link>)}</nav>}</div>
      {cards.length ? <div className="sc-grid">{cards.map(c => <CardView key={c.id} c={c} staff />)}</div> : <Empty>Nothing is shared in this class yet.</Empty>}</section>}
    <section className="card st-guide"><h2>How sharing works</h2><ul><li><b>It stays in the class.</b> Only this class, its teacher and school, and the student’s own parents can open it.</li><li><b>It has to work first.</b> A student must solve their own level or win their own game before they can send it.</li><li><b>No comments.</b> Classmates can only pick one of four friendly reactions.</li><li><b>You can take it down</b> at any time. Open it and choose “Take it down”.</li><li><b>Games with an AI.</b> Only the names of the signs are shared, for example “Thumb up”. Photos, drawings and sounds stay on each student’s own computer. You can try such a game without a camera: choose “Play with cards”.</li></ul></section>
  </>);
}
