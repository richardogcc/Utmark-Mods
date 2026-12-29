// Gives an address to each new page, and tells the host where the old addresses lead. It never changes an address that exists.
//   node --no-warnings scripts/addresses.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { redirects } from '../src/lib/address.ts';
import { addresses } from '../src/lib/players/names.ts';

const save = (path, value) => writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`);
const json = (path) => JSON.parse(readFileSync(path, 'utf8'));
save('src/data/editorial/player-addresses.json', addresses(json('src/data/editorial/skills.json').skills));
const host = json('vercel.json');
writeFileSync('vercel.json', readFileSync('vercel.json', 'utf8').replace(/\n {2}"redirects": \[[\s\S]*?\n {2}\],/, '').replace('\n  "headers": [', `\n  "redirects": [\n${redirects().map((r) => `    ${JSON.stringify(r)}`).join(',\n')}\n  ],\n  "headers": [`));
if (JSON.stringify(json('vercel.json').headers) !== JSON.stringify(host.headers)) throw new Error('vercel.json lost its headers');
