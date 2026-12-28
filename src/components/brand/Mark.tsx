import VincArt from '@/components/VincArt';
import { letters } from '@/lib/brand';

/** The school's logo, or its letters while it has none. Without a school: Vinc. */
export default function Mark({ brand, size = '' }: { brand: { name: string; code: string; logo: string | null } | null; size?: '' | 'big' | 'tiny' }) {
  if (!brand) return <span className={'bmark art ' + size} aria-hidden="true"><VincArt label="" /></span>;
  return <span className={'bmark ' + size} aria-hidden="true">{brand.logo ? <img src={brand.logo} alt="" /> : letters(brand.name)}</span>;
}

/** "Powered by VINC Lab", in the bottom corner of a school's pages. */
export const Powered = ({ foot }: { foot?: boolean }) => <a className={'powered' + (foot ? ' foot' : '')} href="https://vinc-lab.com" target="_blank" rel="noopener"><VincArt label="" /><span>Powered by <b>VINC Lab</b></span></a>;
