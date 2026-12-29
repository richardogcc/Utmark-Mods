// Sends the finished site to its host, by hand. The host receives files, never access to a repository.
//   npm run send                 a preview, with its own address
//   npm run send -- --production the public address. Look at the preview first.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

const cwd = join(import.meta.dirname, '..');
const production = process.argv.includes('--production');
const program = process.env.VERCEL ?? 'vercel';
const run = (...args) => execFileSync(program, args, { cwd, stdio: ['ignore', 'pipe', 'inherit'], encoding: 'utf8', maxBuffer: 2 ** 28 }).trim();
if (!existsSync(join(cwd, '.vercel/project.json'))) {
  console.error('This folder is not tied to the project of the site yet. Once: vercel login, then vercel link --project utmark-wiki');
  process.exit(1);
}
const kind = production ? ['--prod'] : [];
run('build', '--yes', ...kind);
// Newer versions of the program answer with a whole record: the address is what is wanted.
const answer = run('deploy', '--prebuilt', '--archive=tgz', '--yes', ...kind);
console.log(`https://${/[\w-]+\.vercel\.app/.exec(answer)?.[0] ?? ''}`);
