// The same catalogue as that of the creators' tools, told as the guide tells it.
import { catalogue } from '../../lib/book.ts';
import { type Lang, LANGS } from '../../lib/data.ts';
import { PLAYERS } from '../../lib/players/goods.ts';
export const getStaticPaths = () => LANGS.map((lang) => ({ params: { lang } }));
export const GET = ({ params }: { params: { lang: Lang } }): Response =>
  new Response(JSON.stringify(catalogue(params.lang, PLAYERS)), { headers: { 'content-type': 'application/json' } });
