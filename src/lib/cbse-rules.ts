/** CBSE hours and labels, safe to use in the browser too. Source: CBSE CT and AI curriculum framework, Classes 3 to 8 (2026-27). */
export type Strand = 'ct' | 'ai' | 'project';
export const STRANDS: Strand[] = ['ct', 'ai', 'project'];
export const STRAND_NAME: Record<Strand, string> = { ct: 'Computational thinking', ai: 'Artificial intelligence', project: 'Projects' };
export const STRAND_ICON: Record<Strand, string> = { ct: '🧩', ai: '🤖', project: '🛠️' };
/** Suggested hours a year. */
export const TARGET_HOURS = (grade: number): Partial<Record<Strand, number>> => (grade <= 5 ? { ct: 50 } : { ct: 40, ai: 20, project: 40 });
export const strandsFor = (grade: number) => STRANDS.filter(s => TARGET_HOURS(grade)[s]);
export const OBS_LEVELS = ['Beginning', 'Developing', 'Proficient', 'Advanced'] as const;
export const CBSE_LINKS = {
  page: 'https://cbseacademic.nic.in/ct-ai.html',
  framework: 'https://cbseacademic.nic.in/web_material/CurriculumMain27/CTAI_Pri_2026-27.pdf',
  handbook: (g: number, who: 'SH' | 'TH') => `https://cbseacademic.nic.in/web_material/CurriculumMain27/CTAI_Pri${g}${who}_2026-27.pdf`
};
/** Today in India, as YYYY-MM-DD. */
export const today = (d = new Date()) => new Date(d.getTime() + 330 * 60_000).toISOString().slice(0, 10);
/** The school year runs from April to March. */
export function schoolYear(day = today()) {
  const y = Number(day.slice(0, 4)), start = Number(day.slice(5, 7)) >= 4 ? y : y - 1;
  return { start: `${start}-04-01`, end: `${start + 1}-03-31`, label: `${start}–${String(start + 1).slice(2)}` };
}
export const hrs = (minutes: number) => { const h = minutes / 60; return h >= 10 || Number.isInteger(h) ? String(Math.round(h)) : h.toFixed(1); };
