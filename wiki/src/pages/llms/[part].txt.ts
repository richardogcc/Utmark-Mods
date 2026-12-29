// The site as text, in parts.
import type { APIRoute } from 'astro';
import { PARTS, part } from '../../lib/llms.ts';

export const getStaticPaths = () => Object.keys(PARTS).map((p) => ({ params: { part: p } }));
export const GET: APIRoute = ({ params }) => new Response(part(params.part ?? ''), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
