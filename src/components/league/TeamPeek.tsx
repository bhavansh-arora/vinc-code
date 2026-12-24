'use client';
import { useState } from 'react';
import { medalOf, teamScore } from '@/lib/league/rules';

const SIZE = 30, PLAN = { stars: { label: 'The 5 best get 100. The others watch.', points: Array(5).fill(100) as number[] }, all: { label: 'Everyone plays and gets 70, the least for finishing.', points: Array(SIZE).fill(70) as number[] } };
/** The landing page's taste of the League: the real scoring rule, on a class of thirty. */
export default function TeamPeek() {
  const [pick, setPick] = useState<keyof typeof PLAN | null>(null), pts = pick ? PLAN[pick].points : [], score = teamScore(pts, SIZE), medal = pick ? medalOf(score) : null;
  return (
    <div className="lp-peek"><b>Which class of 30 gets more?</b>
      <div className="lp-peekbtns">{(Object.keys(PLAN) as (keyof typeof PLAN)[]).map(k => <button key={k} type="button" aria-pressed={pick === k} onClick={() => setPick(k)}>{PLAN[k].label}</button>)}</div>
      <div className="lp-team" aria-hidden="true">{Array.from({ length: SIZE }, (_, i) => <i key={i} className={i < pts.length ? 'on' : ''} style={{ transitionDelay: `${i * 12}ms` }} />)}</div>
      <p role="status">{!pick ? 'Press one, and see the score of the team.' : <><b className="lp-teamscore">{score} of 100 {medal ? `${medal.icon} ${medal.name}` : ''}</b> {pick === 'stars' ? 'Five stars cannot carry a class.' : 'Nobody had to be a genius. Everybody had to join.'}</>}</p></div>);
}
