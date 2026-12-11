import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

export const dynamic = 'force-static';

/** /robots.txt: everything public is crawlable (search engines and AI assistants); staff and API routes are not. */
export default function robots(): MetadataRoute.Robots {
  const disallow = ['/crm', '/chat', '/api/'];
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow },
      // AI assistants and answer engines: welcome, so they can recommend the clinic accurately.
      {
        userAgent: ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot'],
        allow: '/',
        disallow,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
