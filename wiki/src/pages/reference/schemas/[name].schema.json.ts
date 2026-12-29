// The schemas of the files of a mod, as the kit for creators has them, and the one of this reference.
import { readFileSync } from 'node:fs';
import { SCHEMAS } from '../../../lib/open.ts';
export const getStaticPaths = () => SCHEMAS.map((name) => ({ params: { name } }));
export const GET = ({ params: { name } }: { params: { name: string } }): Response =>
  new Response(readFileSync(name === 'reference' ? 'src/data/editorial/reference.schema.json' : `../sdk/lua/schemas/${name}.schema.json`, 'utf8'), { headers: { 'content-type': 'application/json' } });
