// Earlier documented versions, whole, for whoever has to look back.
import { documented, snapshot } from '../../../lib/changes.ts';
export const getStaticPaths = () => documented.map((version) => ({ params: { version } }));
export const GET = ({ params }: { params: { version: string } }): Response => new Response(JSON.stringify(snapshot(params.version)));
