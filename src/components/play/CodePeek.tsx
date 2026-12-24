'use client';
/** "See it as code": the picture program in real Python words, with the running line lit up. */
import StepCode from '@/components/steps/StepCode';
import { blocksToPython } from '@/lib/steps-kit';
export default function CodePeek({ text, active, error, onClose }: { text: string; active: number | null; error: number | null; onClose: () => void }) {
  return (
    <aside className="dl-peek" aria-label="Your blocks as code">
      <header><b>🐍 Your blocks in Python</b><button type="button" className="gm-x" onClick={onClose} aria-label="Hide the code">✕</button></header>
      {text.trim() ? <StepCode code={blocksToPython(text)} lang="script" active={active} error={error} /> : <p>Add a block and see its code here.</p>}
    </aside>
  );
}
