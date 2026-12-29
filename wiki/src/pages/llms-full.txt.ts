import { whole } from '../lib/llms.ts';

export const GET = (): Response => new Response(whole(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
