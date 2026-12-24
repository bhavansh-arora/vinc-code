/** Coding ideas a student has practised, weakest first. For the student, the parent and the teacher. */
import type { ConceptView } from '@/lib/practice';
import '@/app/steps.css';
const WORD = { weak: 'Needs practice', growing: 'Growing', strong: 'Strong' } as const, ICON = { weak: '○', growing: '◐', strong: '●' } as const;
export default function ConceptList({ list, tips }: { list: ConceptView[]; tips?: boolean }) {
  if (!list.length) return <p className="small muted">Nothing here yet. Coding ideas show up after the first daily practice.</p>;
  return (
    <ul className="dl-ideas">{list.map(c => (
      <li key={c.concept} className={c.strength}><span className="dl-ideaname"><span aria-hidden="true">{c.icon}</span> {c.name}</span><span className="dl-state"><span aria-hidden="true">{ICON[c.strength]}</span> {WORD[c.strength]}</span>
        {tips && c.strength === 'weak' && <small>{c.tip.replace(/`/g, '')}</small>}</li>
    ))}</ul>
  );
}
