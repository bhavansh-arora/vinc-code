/** Text with `code` in it, for server pages. */
export function Tick({ text }: { text: string }) { return <>{text.split('`').map((p, i) => (i % 2 ? <code key={i} className="py-code">{p}</code> : <span key={i}>{p}</span>))}</>; }
