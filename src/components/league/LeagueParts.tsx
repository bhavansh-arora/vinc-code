import type { Team } from '@/lib/league/league';
import { BEST_WEEKS, medalOf, MEDALS, weekInSeason } from '@/lib/league/rules';

/** The team's score this week, with the three medal marks. */
export function TeamMeter({ team, now }: { team: Team; now: number }) {
  const score = team.weeks[now - 1] ?? 0, medal = medalOf(score), next = [...MEDALS].reverse().find(m => score < m.at);
  return (
    <div className="lg-meter"><div className="spread"><b className="lg-score">{score}<small> of 100</small></b><span className="lg-medal">{medal ? <><span aria-hidden="true">{medal.icon}</span> {medal.name} this week</> : 'No medal yet'}</span></div>
      <div className="lg-bar" role="img" aria-label={`Team score ${score} of 100`}><span style={{ width: score + '%' }} />{MEDALS.map(m => <i key={m.id} style={{ left: m.at + '%' }} className={score >= m.at ? 'got' : ''}><em aria-hidden="true">{m.icon}</em></i>)}</div>
      <p className="small muted">{team.players} of {team.size} {team.size === 1 ? 'student has' : 'students have'} played this week.{next ? ` ${next.name} needs ${next.at} points.` : ' Every medal reached!'}{team.players < team.size ? ' Each friend who joins lifts the score.' : ' Everyone is on board!'}</p></div>);
}
export function SeasonStrip({ weeks, now, label }: { weeks: (number | null)[]; now: number | null; label: string }) {
  const best = new Set(weeks.map((v, i) => [v ?? -1, i]).sort((a, b) => b[0] - a[0]).slice(0, BEST_WEEKS).filter(x => x[0] > 0).map(x => x[1]));
  return <ol className="lg-weeks" aria-label={label}>{weeks.map((v, i) => { const m = v === null ? null : medalOf(v); return <li key={i} className={(i + 1 === now ? 'now' : '') + (v !== null && !best.has(i) ? ' out' : '')}><span>Week {i + 1}</span><b>{v === null ? '' : v}</b><em aria-hidden="true">{m?.icon ?? (v === null ? '·' : '○')}</em></li>; })}</ol>;
}
export function LeagueTable({ rows, me, open, caption }: { rows: { rank: number; team: Team; gap: boolean }[]; me: number | null; open: boolean; caption: string }) {
  if (!rows.length) return <p className="muted">No team has played yet.</p>;
  return (
    <div className="table-wrap"><table className="data lg-table"><caption className="lg-sr">{caption}</caption><thead><tr><th className="num">Place</th><th>Team</th><th>{open ? 'School' : 'Class'}</th><th className="lg-wide">Medals</th><th className="num">Season</th></tr></thead>
      <tbody>{rows.flatMap(({ rank, team: t, gap }) => { const medals = t.weeks.flatMap(w => (w === null ? [] : [medalOf(w)])).filter(m => m !== null); return [
        ...(gap ? [<tr key={t.key + 'g'} className="lg-gap" aria-hidden="true"><td colSpan={5}>⋯</td></tr>] : []),
        <tr key={t.key} className={t.id !== null && t.id === me ? 'me' : ''}><td className="num"><b>{t.total ? rank : '·'}</b></td><td><span className="lg-team"><span aria-hidden="true">{t.icon}</span><b>{t.name}</b>{t.id !== null && t.id === me && <em>your team</em>}</span></td>
          <td>{open ? <>{t.school}{t.city && <span className="small muted">, {t.city}</span>}</> : t.cls}</td><td className="lg-wide"><span aria-label={medals.length ? medals.map(m => m!.name).join(', ') : 'none yet'}>{medals.map((m, i) => <span key={i} aria-hidden="true">{m!.icon}</span>)}</span></td><td className="num"><b>{t.total}</b></td></tr>]; })}</tbody></table></div>);
}
export const nowIn = (week: string) => weekInSeason(week);
