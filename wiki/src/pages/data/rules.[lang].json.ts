// What the checker and the editors read in the browser.
import { type Lang, LANGS } from '../../lib/data.ts';
import { rules } from '../../lib/rules.ts';
export const getStaticPaths = () => LANGS.map((lang) => ({ params: { lang } }));
export const GET = ({ params }: { params: { lang: Lang } }): Response =>
  new Response(JSON.stringify(rules(params.lang)), { headers: { 'content-type': 'application/json' } });
