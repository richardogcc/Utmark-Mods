// Checks every example of the interface reference: each one is put in a theme of a tiny mod and, when UTMARK_MOD names
// the tool of an installed game, read by utmark-mod as the game would read it. Without the tool only its shape is looked at.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const here = (file) => JSON.parse(readFileSync(join(import.meta.dirname, '../src/data', file), 'utf8'));
const { examples } = here('editorial/interface.json');
const { components, bindings } = here('generated/ui.json');
const tool = process.env.UTMARK_MOD;
const place = tool ? mkdtempSync(join(tmpdir(), 'utmark-interface-')) : '';
let wrong = 0;
let count = 0;
const say = (name, text) => {
  wrong++;
  console.error(`${name}: ${text}`);
};
for (const part of components) if (!examples[part.id]?.minimal || !examples[part.id].advanced) say(part.id, 'it has no minimal and advanced example');
for (const [id, pair] of Object.entries(examples)) {
  for (const [kind, example] of Object.entries(pair)) {
    count++;
    const name = `${id} (${kind})`;
    if (example.target !== id) say(name, 'it is about another part');
    if (example.binding && !bindings.some((b) => b.name === example.binding)) say(name, `no value is called ${example.binding}`);
    if (!tool) continue;
    const dir = join(place, 'my_mod');
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(join(dir, 'ui'), { recursive: true });
    const write = (file, value) => writeFileSync(join(dir, file), JSON.stringify(value));
    write('pack.json', { id: 'my_mod', version: '0.1.0', api: 1, affects: ['presentation'], dependencies: { core: '^0.1.0' } });
    write('mod.json', { format: 1, name: { en: 'Example', es: 'Ejemplo' }, author: 'Example', category: 'interface', multiplayer: 'optional', license: 'CC0-1.0', gameVersion: '>=0.2.0' });
    write('ui/theme.json', { schema: 1, id: 'my_mod:theme', name: 'Example', extends: 'core:classic', components: [example] });
    try {
      const out = execFileSync(tool, ['validate', dir], { stdio: 'pipe' }).toString();
      // A value the reader leaves out is told in a line that names the theme file.
      const fault = out.split('\n').find((line) => /ui\/theme\.json/.test(line));
      if (fault) say(name, fault.trim());
    } catch (e) {
      say(name, String(e.stderr || e.stdout).trim().split('\n')[0]);
    }
  }
}
if (place) rmSync(place, { recursive: true, force: true });
console.log(`${count} examples of the interface checked${tool ? ' with utmark-mod' : ''}, ${wrong} problems`);
process.exit(wrong ? 1 : 0);
