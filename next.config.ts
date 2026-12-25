import type { NextConfig } from 'next';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' }
];

const nextConfig: NextConfig = {
  output: 'standalone', // small self-contained server for the Docker image
  poweredByHeader: false,
  devIndicators: false,
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      // The pages with a camera and microphone button. The browser reads this header only when a page is really loaded: links to
      // "My own AI" and into the Studio are plain links (<a>, not <Link>). A game that was reached another way loads itself once more.
      ...['/ai-lab/own', '/studio', '/studio/:path*'].map(source => ({ source, headers: [{ key: 'Permissions-Policy', value: 'camera=(self), microphone=(self), geolocation=()' }] })),
      // Recorded voice clips are named after their text, so a changed line gets a new file.
      { source: '/voice/:file([a-z0-9]+\\.mp3)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      // World soundtracks are requested with ?v=MUSIC_VERSION (src/components/play/music.ts), bumped when one is replaced.
      { source: '/music/:file([a-z]+\\.mp3)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] }
    ];
  },
  async rewrites() {
    return [
      { source: '/game', destination: '/game/index.html' },
      // /login and /signup are one page, so switching tabs and signing up never swaps the page out.
      { source: '/signup', destination: '/login?tab=signup' }
    ];
  }
};

export default nextConfig;
