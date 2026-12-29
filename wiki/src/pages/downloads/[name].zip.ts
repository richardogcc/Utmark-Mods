// Each example as a folder ready to open: the same files that the pages show and that utmark-mod has checked.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { APIRoute } from 'astro';
import { filesOf } from '../../lib/examples.ts';
import { zip } from '../../lib/zip.ts';

const root = join(process.cwd(), 'examples');
export const getStaticPaths = () => readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => ({ params: { name: d.name } }));
export const GET: APIRoute = ({ params }) => {
  const name = params.name ?? '';
  const data = zip(filesOf(name).map((f) => ({ name: `${name}/${f}`, data: new Uint8Array(readFileSync(join(root, name, f))) })));
  return new Response(data.slice(), { headers: { 'Content-Type': 'application/zip' } });
};
