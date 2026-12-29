import { index } from '../lib/llms.ts';

export const GET = (): Response => new Response(index(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
