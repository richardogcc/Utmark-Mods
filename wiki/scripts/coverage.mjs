// Prints how much of the public game the site explains, and fails if something that must be whole is not.
import { faults, rows } from '../src/lib/coverage.ts';

const all = rows();
const wide = Math.max(...all.map((r) => r.title.en.length));
for (const r of all) {
  const share = (n) => `${n}/${r.of}`.padStart(9);
  console.log(`${r.title.en.padEnd(wide)}  en ${share(r.have.en)}  es ${share(r.have.es)}${r.must ? '' : '   (told, not required)'}`);
}
const wrong = faults();
for (const f of wrong) console.error(`missing: ${f}`);
if (process.argv.includes('--missing')) for (const r of all.filter((x) => !x.must)) console.log(`\n${r.title.en}, without: ${r.missing.join(', ')}`);
process.exit(wrong.length ? 1 : 0);
