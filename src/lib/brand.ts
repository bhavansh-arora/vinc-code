/**
 * A school's own look. A school picks two colours; everything else is worked out here, so that text stays easy to read
 * whatever the school picks. Pure functions: the preview in the browser and the real pages use the same ones.
 */
export interface Brand {
  /** What people see at the top: the school's short name, or its full name. */
  name: string; code: string;
  /** The address of the logo, or null: then a tile with letters is shown. */
  logo: string | null;
  /** The two chosen colours, or null for the VINC colours. */
  color: string | null; accent: string | null;
}
/** The small part of it that the games need for their top bar. */
export interface GameBrand { name: string; code: string; logo: string | null; bar: string | null; on: string | null }

export const NAME_MAX = 40, LOGO_MAX = 200_000, LOGO_SIZE = 512;
export const VINC_COLOR = '#2B1A10', VINC_ACCENT = '#D98A1C';

/** Ready-made pairs: the main colour and the button colour. */
export const PRESETS: { name: string; color: string; accent: string }[] = [
  { name: 'Navy and gold', color: '#14305E', accent: '#F2B31B' },
  { name: 'Royal blue', color: '#1D4FD7', accent: '#FFB020' },
  { name: 'Maroon', color: '#7A1230', accent: '#E8A33D' },
  { name: 'Bright red', color: '#C62828', accent: '#1F3A5F' },
  { name: 'Forest green', color: '#1E5B3A', accent: '#F4B740' },
  { name: 'Teal', color: '#0B6E72', accent: '#F28C38' },
  { name: 'Purple', color: '#5B2A86', accent: '#F5B82E' },
  { name: 'Charcoal', color: '#2A2F3A', accent: '#2FA8E0' }
];

const DARK = '#14110F', WHITE = '#FFFFFF';
type RGB = [number, number, number];

/** "#1d4fd7", "1D4FD7" or "#14f" become "#1D4FD7". Anything else gives null. */
export function hex(v: unknown): string | null {
  const s = String(v ?? '').trim().replace(/^#/, '');
  if (/^[0-9a-f]{3}$/i.test(s)) return '#' + [...s].map(c => c + c).join('').toUpperCase();
  return /^[0-9a-f]{6}$/i.test(s) ? '#' + s.toUpperCase() : null;
}
const rgb = (h: string): RGB => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)) as RGB;
const toHex = (c: number[]) => '#' + c.map(x => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('').toUpperCase();
/** `part` of a, the rest b. */
export const mix = (a: string, b: string, part: number) => { const x = rgb(a), y = rgb(b); return toHex(x.map((v, i) => v * part + y[i] * (1 - part))); };
const lum = (h: string) => { const [r, g, b] = rgb(h).map(v => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
/** The WCAG contrast of two colours, 1 to 21. */
export const contrast = (a: string, b: string) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

/** Moves a colour towards `to` in small steps, until it can be read on `on`. */
function until(color: string, to: string, on: string, min: number): string {
  for (let i = 0; i <= 50; i++) { const c = mix(to, color, i / 50); if (contrast(c, on) >= min) return c; }
  return to;
}
/** A surface in this colour, and the text to put on it. White text where it suits, made a little darker if that is needed. */
export function surface(color: string, min = 5): { bg: string; on: string } {
  return contrast(color, WHITE) >= 3 ? { bg: until(color, '#000000', WHITE, min), on: WHITE } : { bg: until(color, WHITE, DARK, min), on: DARK };
}

/** All colours of the pages, light and dark, from the two that the school chose. */
export function palette(color: string, accent: string) {
  const side = surface(color), btn = surface(accent, 4.6), light = { paper: mix(color, '#FBFBFC', .045), card: WHITE }, dark = { paper: mix(color, '#121317', .07), card: mix(color, '#1D1F25', .07) };
  return {
    side, btn,
    light: { ...light, paper2: mix(color, '#F1F2F4', .09), line: mix(color, '#DDE0E5', .12), ink: mix(color, '#15171C', .1), ink2: '#454A54', muted: '#575D68', link: until(color, '#000000', light.paper, 5.5), fill: until(color, '#000000', light.paper, 3.2), hot: until(accent, '#000000', WHITE, 3) },
    dark: { ...dark, paper2: mix(color, '#24262D', .1), line: mix(color, '#3A3D46', .14), ink: '#EEF0F4', ink2: '#CDD1D9', muted: '#A7ADB9', link: until(color, WHITE, dark.card, 5.2), fill: until(color, WHITE, dark.paper, 3.2), hot: until(accent, WHITE, dark.card, 3) }
  };
}
type Tones = ReturnType<typeof palette>['light'];
const vars = (t: Tones) => `--paper:${t.paper};--paper-2:${t.paper2};--card:${t.card};--line:${t.line};--ink:${t.ink};--ink-2:${t.ink2};--muted:${t.muted};--amber-ink:${t.link};--fill:${t.fill};--hot:${t.hot};--dot:transparent`;

/** The style of a page in the school's colours. Empty for the VINC colours. Only checked colour codes reach it. */
export function brandCss(b: Pick<Brand, 'color' | 'accent'> | null, scope = ':root', dark = true): string {
  const c = hex(b?.color), a = hex(b?.accent) ?? VINC_ACCENT; if (!c) return '';
  const p = palette(c, a), both = `--side:${p.side.bg};--on-side:${p.side.on};--btn:${p.btn.bg};--on-btn:${p.btn.on}`;
  return `${scope}{${both};${vars(p.light)}}` + (dark ? `@media (prefers-color-scheme:dark){${scope}{${vars(p.dark)}}}` : '');
}

/** The VINC colours by name, for a preview inside a page that already wears other colours. */
export const vincCss = (scope: string) => `${scope}{--side:${VINC_COLOR};--on-side:#F7F0E3;--btn:${VINC_ACCENT};--on-btn:${VINC_COLOR};--fill:#1F6F66;--hot:${VINC_ACCENT};--paper:#F7F0E3;--paper-2:#EFE2CC;--card:#FFF9EF;--line:#DCCBAE;--ink:${VINC_COLOR};--ink-2:#5E4634;--muted:#6E5442;--amber-ink:#9A5B0A}`;

/** The letters on the tile when there is no logo: "Delhi Public School" gives "DPS". */
export function letters(name: string): string {
  const w = name.replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/).filter(x => x && !/^(of|the|and|for|de)$/i.test(x));
  return (w.length > 1 ? w.slice(0, 3).map(x => [...x][0]).join('') : [...(w[0] ?? 'S')].slice(0, 2).join('')).toUpperCase();
}
export function gameBrand(b: Brand | null): GameBrand | null {
  if (!b) return null; const c = hex(b.color), s = c ? surface(c) : null;
  return { name: b.name, code: b.code, logo: b.logo, bar: s?.bg ?? null, on: s?.on ?? null };
}
