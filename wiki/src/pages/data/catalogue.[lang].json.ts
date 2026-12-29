// What the calculator, the comparison and the explorer of recipes read in the browser.
import { catalogue } from '../../lib/book.ts';
import { type Lang, LANGS } from '../../lib/data.ts';
export const getStaticPaths = () => LANGS.map((lang) => ({ params: { lang } }));
export const GET = ({ params }: { params: { lang: Lang } }): Response =>
  new Response(JSON.stringify(catalogue(params.lang)), { headers: { 'content-type': 'application/json' } });
