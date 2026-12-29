// What the explorer of relations reads in the browser.
import { type Lang, LANGS } from '../../lib/data.ts';
import { web } from '../../lib/web.ts';
export const getStaticPaths = () => LANGS.map((lang) => ({ params: { lang } }));
export const GET = ({ params }: { params: { lang: Lang } }): Response =>
  new Response(JSON.stringify(web(params.lang)), { headers: { 'content-type': 'application/json' } });
