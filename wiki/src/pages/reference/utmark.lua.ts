// The types that an editor reads to complete the functions of Utmark.
import { readFileSync } from 'node:fs';
export const GET = (): Response => new Response(readFileSync('../sdk/lua/types/utmark.lua', 'utf8'), { headers: { 'content-type': 'text/plain' } });
