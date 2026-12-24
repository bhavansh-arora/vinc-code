import { SKILL_INFO, SKILL_LIST } from '@/data/ct/kit';
import { MIN_EVIDENCE, skillWord, type SkillMap } from '@/lib/cbse';

/** The four CBSE thinking skills of one student. */
export default function SkillMeters({ skills }: { skills: SkillMap }) {
  return (
    <div className="skill-meters">{SKILL_LIST.map(k => { const s = skills[k], i = SKILL_INFO[k]; return (
      <div key={k} className="skill-meter">
        <span className="ic" aria-hidden="true">{i.icon}</span>
        <div><b>{i.name}</b><span className="small muted">{i.kid}</span></div>
        <div className="bar" role="img" aria-label={`${i.name}: ${s.pct === null ? 'not enough work yet' : Math.round(s.pct) + ' percent'}`}><span style={{ width: `${s.pct ?? 0}%` }} /></div>
        <span className="small">{s.pct === null ? `${s.items} of ${MIN_EVIDENCE} tasks done to see this` : <><b>{Math.round(s.pct)}%</b> · {skillWord(s.pct)}</>}</span>
      </div>); })}</div>
  );
}
