import { after } from 'next/server';
import { handle } from '@/server/chat/index.mjs';

/**
 * Live chat + CRM API (server/chat/). Plain HTTP that the browsers poll, so it runs on Vercel.
 * Bot replies are posted just after the response (`after`), so the visitor sees "typing…" first.
 */
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const run = (request: Request) => handle(request, { defer: (fn: () => Promise<unknown>) => after(fn) });

export const GET = run;
export const POST = run;
export const PATCH = run;
export const DELETE = run;
export const OPTIONS = run;
