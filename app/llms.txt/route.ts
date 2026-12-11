import { llmsTxt } from '@/lib/llms';

export const dynamic = 'force-static';

/** /llms.txt: a short, plain-text guide to the clinic for AI assistants. */
export function GET() {
  return new Response(llmsTxt(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
