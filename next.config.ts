import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  // The staff console moved from /chat to /crm; keep old bookmarks working.
  async redirects() {
    return [
      { source: '/chat', destination: '/crm', permanent: true },
      // The article got a descriptive address.
      { source: '/blog/single', destination: '/blog/tips-for-healthy-teeth', permanent: true },
    ];
  },
  async headers() {
    return [
      { source: '/images/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' }] },
      // The staff console and the APIs must never appear in search results.
      ...['/crm', '/crm/:path*', '/crm-offline.html', '/crm.webmanifest', '/api/:path*'].map((source) => ({
        source,
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }],
      })),
      // Documents in /public are not pages: keep them out of search results.
      { source: '/:path*.(pdf|docx)', headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] },
    ];
  },
};

export default nextConfig;
