import type { APIRoute } from 'astro';
import { type Lang, LANGS } from '../../lib/data.ts';
import { makeIndex } from '../../lib/search-index.ts';
export const getStaticPaths = () => LANGS.map((lang) => ({ params: { lang } }));
export const GET: APIRoute = async ({ params }) =>
  new Response(JSON.stringify(await makeIndex(params.lang as Lang)), { headers: { 'content-type': 'application/json' } });
