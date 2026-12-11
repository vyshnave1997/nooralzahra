import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  // The staff console moved from /chat to /crm; keep old bookmarks working.
  async redirects() {
    return [{ source: '/chat', destination: '/crm', permanent: true }];
  },
};

export default nextConfig;
