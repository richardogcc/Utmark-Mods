// The structured reference, for assistants and for the tools of others.
import { make, names } from '../../lib/open.ts';
export const getStaticPaths = () => names().map((file) => ({ params: { file } }));
export const GET = ({ params }: { params: { file: string } }): Response =>
  new Response(JSON.stringify(make(params.file)), { headers: { 'content-type': 'application/json' } });
