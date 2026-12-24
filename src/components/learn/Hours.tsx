import { STRAND_ICON, STRAND_NAME, TARGET_HOURS, hrs, strandsFor, type Strand } from '@/lib/cbse-rules';

/** Hours taught (from the lesson log) against the suggested hours of the framework. */
export default function Hours({ grade, taught, screen }: { grade: number; taught: Record<Strand, number>; screen?: Record<Strand, number> }) {
  return (
    <div className="hours">{strandsFor(grade).map(s => { const t = TARGET_HOURS(grade)[s]!, v = taught[s] / 60 / t * 100; return (
      <div className="hour-row" key={s}><b>{STRAND_ICON[s]} {STRAND_NAME[s]}</b>
        <div className="bar" role="img" aria-label={`${STRAND_NAME[s]}: ${hrs(taught[s])} of ${t} hours taught`}><span style={{ width: Math.min(100, v) + '%' }} /></div>
        <span className="small"><b>{hrs(taught[s])}</b> of {t} hours{screen ? <><br /><span className="muted">{Math.round(screen[s])} min per student on VINC Code</span></> : null}</span></div>); })}</div>
  );
}
