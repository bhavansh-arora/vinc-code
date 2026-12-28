/** Reads a pasted list of people: "Meera Iyer, 3-A, 4-B" or columns copied from Excel. Used by the preview and by the server. */
export interface Sec { id: number; grade: number; name: string }
export interface ClassRef { grade: number; /** "A", or a name like "ROSE". */ letter: string; /** "3-A": how the class is written. */ label: string; /** The section, if it is already there. */ id: number | null }
export interface Line { name: string; classes: ClassRef[]; problem: string | null }
export const ROSTER_MAX = 300;

const ROMAN: Record<string, number> = { III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8 };
/** The part after the class number: "3-A", "A" and "3 a" are all A. */
export const letterOf = (grade: number, name: string) => name.trim().replace(new RegExp(`^(?:class\\s*)?${grade}\\s*[-–:. ]*`, 'i'), '').trim().toUpperCase();
const clean = (s: string) => s.replace(/[\u0000-\u001f\u007f<>"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60);

/** Finds classes in "3-A, 4B", "Class 3 A", "V-A and VI-B" or "3" next to "A". */
export function readClasses(text: string, have: Sec[]): { classes: ClassRef[]; problem: string | null } {
  const t = ' ' + text.replace(/\b(class|grade|std|standard|section|sec|and)\b\.?/gi, ' ').replace(/[,;/&|+]/g, ' ') + ' ', out: ClassRef[] = []; let problem: string | null = null;
  const re = /(?<![A-Za-z0-9])(VIII|VII|VI|IV|V|III|\d{1,2})(?:st|nd|rd|th)?(?:\s*[-–:.]\s*|\s*)([A-Za-z][A-Za-z]{0,11})?(?![A-Za-z0-9])/gi;
  for (const m of t.matchAll(re)) {
    const grade = ROMAN[m[1].toUpperCase()] ?? Number(m[1]), letter = (m[2] ?? '').toUpperCase();
    if (grade < 3 || grade > 8) { problem ??= `Class ${grade} is not in VINC Code. It has Classes 3 to 8.`; continue; }
    const inGrade = have.filter(s => s.grade === grade), hit = inGrade.find(s => letterOf(grade, s.name) === letter) ?? (letter ? undefined : inGrade.length === 1 ? inGrade[0] : undefined);
    if (!hit && !letter) { problem ??= `Which section of Class ${grade}? Write it like ${grade}-A.`; continue; }
    const ref = hit ? { grade, letter: letterOf(grade, hit.name), label: hit.name.startsWith(String(grade)) ? hit.name : `${grade}-${hit.name}`, id: hit.id } : { grade, letter, label: `${grade}-${letter}`, id: null };
    if (!out.some(c => c.grade === ref.grade && c.letter === ref.letter)) out.push(ref);
  }
  if (!out.length && !problem && text.trim()) problem = `We could not read the class "${clean(text).slice(0, 20)}". Write it like 3-A.`;
  return { classes: out, problem };
}

/** A heading row says which columns to read: other columns, like a phone number, are left out. */
function headings(cells: string[]): { name: number[]; cls: number[]; width: number } | null {
  if (cells.some(c => /\d/.test(c))) return null;
  const find = (re: RegExp, not?: RegExp) => cells.flatMap((c, i) => re.test(c) && !not?.test(c) ? [i] : []);
  const name = find(/\bnames?\b/i, /father|mother|parent|guardian|school|user|house/i), cls = find(/\b(class(es)?|grades?|std|standard|sections?|sec|div(ision)?)\b/i, /teacher|name/i);
  return name.length && (cls.length || cells.length < 3 || name.length < cells.length) ? { name, cls, width: cells.length } : null;
}

export function readRoster(text: string, have: Sec[]): Line[] {
  const out: Line[] = []; let head: ReturnType<typeof headings> = null, first = true;
  for (const raw of text.split(/\r?\n/)) {
    const all = raw.split(raw.includes('\t') ? /\t/ : /[,;]/).map(c => c.replace(/^[\s"']+|[\s"']+$/g, ''));
    let cells = all.filter(Boolean);
    if (first && cells.length) { first = false; head = headings(all); if (head) continue; }
    // When the class is the last column, the cells after it are more classes: "Meera Iyer, 3-A, 4-A".
    if (head) { const { name, cls } = head, last = Math.max(-1, ...cls); cells = [name.map(i => all[i] ?? '').join(' ').trim(), ...all.filter((_, i) => cls.includes(i) || (last === head!.width - 1 && i > last))]; if (!cells[0]) continue; cells = cells.filter(Boolean); }
    if (cells.length > 1 && /^\d{1,4}[.)]?$/.test(cells[0])) cells = cells.slice(1); // a serial number
    if (!cells.length) continue;
    let name = cells[0], rest = cells.slice(1).join(' , ');
    if (cells.length === 1) { const m = /^(?:\d{1,3}[.)]\s*)?([^\d]*?)[\s:-]*((?:class|grade|std\.?)?\s*\d.*)$/i.exec(name); if (m && m[1].trim()) { name = m[1]; rest = m[2]; } }
    name = clean(name.replace(/^\d{1,3}[.)]\s*/, ''));
    if (!name) continue;
    const { classes, problem } = readClasses(rest, have);
    out.push({ name, classes, problem: !/\p{L}{2}|\p{L}\p{M}/u.test(name) ? 'This does not look like a name.' : problem });
  }
  return out;
}
