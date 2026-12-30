// Reads what somebody pastes, drops or opens, and tells what is badly written. Scripts are read, never run.
import { check } from '../../lib/check/index.ts';
import { JsonError, readJson } from '../../lib/check/json.ts';
import { type Files, type Rules, isTable } from '../../lib/check/types.ts';
import { el, lang, load, must, say } from './kit.ts';
import { told } from './report.ts';

const out = must('[data-out]');
const rules = await load<Rules>(`/data/rules.${lang}.json`, out);
if (rules) start(rules);

const BIG = 4 << 20;
const PAGE: Record<string, string> = { data: 'data/things.json', en: 'i18n/en.json', es: 'i18n/es.json', script: 'scripts/main.lua' };

/** Which file a pasted text is, by what it says. */
function guess(text: string): string {
  if (!/^\s*(\{|\/\/|\/\*)/.test(text)) return PAGE.script as string;
  try {
    const v = readJson(text, lang).value;
    if (!isTable(v)) return PAGE.data as string;
    if (v.affects || (v.api && v.version)) return 'pack.json';
    if (Array.isArray(v.wheels)) return 'ui/wheels.json';
    if (v.schema && (v.tokens || v.components || v.screens || v.extends)) return 'ui/theme.json';
    if (v.entries || v.scope) return 'lua.json';
    if (v.format || v.summary) return 'mod.json';
    const all = Object.values(v);
    return all.length && all.every((x) => typeof x === 'string') ? (PAGE.en as string) : (PAGE.data as string);
  } catch (e) {
    if (!(e instanceof JsonError)) throw e;
    return /"affects"/.test(text) ? 'pack.json' : /"entries"/.test(text) ? 'lua.json' : /"summary"/.test(text) ? 'mod.json' : (PAGE.data as string);
  }
}

function start(rules: Rules): void {
  const text = must<HTMLTextAreaElement>('[name=text]');
  const kind = must<HTMLSelectElement>('[name=kind]');
  const answer = (files: Files): void => out.replaceChildren(...(files.size ? told(check(files, rules, lang), files) : []));
  const pasted = (): void => {
    if (!text.value.trim()) return out.replaceChildren();
    const file = kind.value || guess(text.value);
    must('[data-guess]').textContent = kind.value ? '' : say(`Read as ${file}`, `Leído como ${file}`);
    answer(new Map([[file, text.value]]));
  };
  let waiting = 0;
  text.addEventListener('input', () => {
    clearTimeout(waiting);
    waiting = window.setTimeout(pasted, 250);
  });
  kind.addEventListener('change', pasted);

  async function open(list: { path: string; file: File }[]): Promise<void> {
    // The folder of the mod is the one that holds pack.json, however deep the choice was.
    const packs = list.map((x) => x.path).filter((p) => /(^|\/)pack\.json$/.test(p));
    const root = packs.toSorted((a, b) => a.length - b.length)[0]?.replace(/pack\.json$/, '') ?? '';
    const files: Files = new Map();
    for (const { path, file } of list) {
      if (!path.startsWith(root) || path.split('/').some((x) => x.startsWith('.'))) continue;
      const name = path.slice(root.length);
      const reads = /\.(json|lua)$/.test(name);
      files.set(home(name), reads && file.size <= BIG ? await file.text() : '');
    }
    text.value = '';
    must('[data-guess]').textContent = '';
    answer(files);
    out.scrollIntoView({ block: 'start' });
    if (packs.length > 1) out.prepend(el('p', 'note', say(`There are ${packs.length} mods in what you opened. This is ${root || packs[0]}`, `Hay ${packs.length} mods en lo que has abierto. Este es ${root || packs[0]}`)));
  }
  /** A loose file goes where a mod has it. */
  const home = (name: string): string =>
    name.includes('/') || /^(pack|mod|lua)\.json$|^[A-Z]/.test(name) ? name : /^(en|es)\.json$/.test(name) ? `i18n/${name}` : name.endsWith('.lua') ? `scripts/${name}` : name.endsWith('.json') ? `data/${name}` : name;
  for (const input of document.querySelectorAll<HTMLInputElement>('input[type=file]'))
    input.addEventListener('change', () => {
      void open([...(input.files ?? [])].map((file) => ({ path: file.webkitRelativePath || file.name, file })));
      input.value = '';
    });

  const place = must('[data-drop]');
  const walk = async (e: FileSystemEntry): Promise<{ path: string; file: File }[]> => {
    if (e.isFile) return [{ path: e.fullPath.slice(1), file: await new Promise<File>((yes, no) => (e as FileSystemFileEntry).file(yes, no)) }];
    const reader = (e as FileSystemDirectoryEntry).createReader();
    const all: FileSystemEntry[] = [];
    for (;;) {
      const some = await new Promise<FileSystemEntry[]>((yes, no) => reader.readEntries(yes, no));
      if (!some.length) break;
      all.push(...some);
    }
    return (await Promise.all(all.map(walk))).flat();
  };
  place.addEventListener('dragover', (e) => {
    e.preventDefault();
    place.classList.add('over');
  });
  place.addEventListener('dragleave', () => place.classList.remove('over'));
  place.addEventListener('drop', async (e) => {
    e.preventDefault();
    place.classList.remove('over');
    const all = [...(e.dataTransfer?.items ?? [])].map((x) => x.webkitGetAsEntry()).filter((x) => x !== null);
    if (all.length) await open((await Promise.all(all.map(walk))).flat());
  });
  must('[data-sample]').addEventListener('click', () => {
    kind.value = '';
    text.value = SAMPLE;
    pasted();
  });
  pasted();
}
const SAMPLE = `{
  "core:recipe": [
    {
      "id": "my_mod:Strong_Cord",
      "name": "my_mod:recipe.strong_cord.name",
      "inputs": [{ "item": "core:brak", "count": 4 }],
      "outputs": [{ "item": "core:cordage", "count": "2" }],
      "station": "oven",
      "time": 240
    }
  ]
}
`;
