'use client';
/** Shows a program: picture blocks for the Junior game, coloured code for everything else. `active` is the running line (from 1). */
import { BlockIcon, BLOCK_WORD } from '@/components/play/JuniorStrip';
import { highlight } from '@/lib/vincscript';
import type { BlockName } from '@/lib/blocks';
import type { StepLang } from '@/lib/steps-kit';

const indentOf = (l: string) => l.length - l.trimStart().length;
/** One block with its picture and its word. */
export function BlockRow({ text }: { text: string }) {
  const s = text.trim(), rep = s.match(/^repeat (\d+)/), name = (rep ? 'repeat' : s.replace('()', '')) as BlockName;
  if (!BLOCK_WORD[name]) return <span className="dl-gapbox">?</span>;
  return <span className="dl-brow"><i className={'gj-block b-' + name}><BlockIcon name={name} /></i><b>{rep ? `repeat ${rep[1]} times` : BLOCK_WORD[name]}</b></span>;
}
export function CodeLine({ text, lang }: { text: string; lang: StepLang }) {
  if (text.trim() === '___') return <span className="dl-gapbox">?</span>;
  if (lang === 'blocks') return <BlockRow text={text} />;
  return <code>{highlight(text).map(([t, c], k) => <span key={k} className={c}>{t}</span>)}</code>;
}
export default function StepCode({ code, lang, active, error, fill }: { code: string; lang: StepLang; active?: number | null; error?: number | null; fill?: string | null }) {
  const lines = code.replace(/\n$/, '').split('\n');
  return (
    <ol className={'dl-code ' + (lang === 'blocks' ? 'blocks' : 'text')} aria-label="Program">
      {lines.map((raw, i) => {
        const gap = raw.trim() === '___', l = gap && fill ? raw.replace('___', fill) : raw, pad = indentOf(raw) / (lang === 'blocks' ? 2 : 4);
        return (
          <li key={i} className={(active === i + 1 ? 'on' : '') + (error === i + 1 ? ' err' : '') + (gap ? ' gap' : '')}>
            <span className="dl-no" style={{ marginRight: `calc(${pad} * var(--pad))` }} aria-hidden="true">{i + 1}</span>{l.trim() ? <CodeLine text={l.trim()} lang={lang} /> : <span>&nbsp;</span>}
          </li>
        );
      })}
    </ol>
  );
}
