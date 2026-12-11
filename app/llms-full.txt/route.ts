import { llmsFullTxt } from '@/lib/llms';

export const dynamic = 'force-static';

/** /llms-full.txt: every treatment in full, for AI assistants. */
export function GET() {
  return new Response(llmsFullTxt(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
