/** One question on paper: board, program and choices. No answers here. */
import StepBoard from '@/components/steps/StepBoard';
import StepCode, { CodeLine } from '@/components/steps/StepCode';
import type { PublicQuestion } from '@/lib/steps-kit';

/** A wide board next to long lines does not fit half a page: then the program goes below the board. */
const tight = (cols: number, code: string) => { const chars = Math.max(...code.split('\n').map(l => l.length)); return cols * 38 + chars * 8.4 > 390 || cols * 31 + chars * 6.4 > 285; };

export default function SheetQuestion({ n, q }: { n: number; q: PublicQuestion }) {
  return (
    <article className="tk-q">
      <h2><span>{n}</span>{q.kind === 'tap' ? 'Follow the program with your finger. Draw a cross where Vinc stops.' : q.ask}</h2>
      <div className={'tk-qbody' + (q.kind === 'choice' || tight(q.map[0].length, q.code) ? ' nomap' : '')}>
        {q.kind !== 'choice' && <StepBoard map={q.map} label={`Board for question ${n}`} />}
        <StepCode code={q.code} lang={q.lang} />
      </div>
      {q.kind !== 'tap' && <ol className="tk-qopts">{q.options.map((o, i) => <li key={i}><b>{'ABCDEF'[i]}</b>{q.kind === 'gap' ? <CodeLine text={o} lang={q.lang} /> : <pre>{o}</pre>}</li>)}</ol>}
    </article>
  );
}
