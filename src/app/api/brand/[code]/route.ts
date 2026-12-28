import { logoOf } from '@/lib/brand-db';

/** The logo of a school. Public, because the school's sign-in page shows it. Its address changes with every new logo. */
export async function GET(_req: Request, { params }: { params: Promise<{ code: string }> }) {
  const png = logoOf(decodeURIComponent((await params).code));
  if (!png) return new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } });
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=31536000, immutable', 'Content-Security-Policy': "default-src 'none'" } });
}
