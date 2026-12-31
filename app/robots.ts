import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

export const dynamic = 'force-static';

/** /robots.txt: everything public is crawlable (search engines and AI assistants); API routes are not.
 * /crm is not listed here on purpose: its page says noindex, and search engines can only see that if they may open it. */
export default function robots(): MetadataRoute.Robots {
  const disallow = ['/api/'];
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow },
      // AI assistants and answer engines: welcome, so they can recommend the clinic accurately.
      {
        userAgent: ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot', 'Applebot-Extended', 'Bingbot', 'DuckAssistBot',
          'Meta-ExternalAgent', 'Amazonbot', 'MistralAI-User', 'cohere-ai', 'YouBot'],
        allow: '/',
        disallow,
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
