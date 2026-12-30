// The whole folder of a mod, or as much of it as there is.
import { type UiRules, checkUi, uiKind } from './interface.ts';
import { JsonError, type Read, readJson } from './json.ts';
import { checkMod, checkPack } from './manifests.ts';
import type { Target } from './patches.ts';
import { type Named, checkAll, checkData, checkTexts } from './records.ts';
import { checkLua, checkScripts } from './script.ts';
import { Desk, type Files, type Lang, type Problem, type Rules } from './types.ts';

export interface Report {
  problems: Problem[];
  records: number;
  scripts: number;
  /** Files that this checker does not read: pictures, models, sounds. */
  unread: string[];
  /** True when there was a pack.json, so that the folder could be checked as a whole. */
  whole: boolean;
}
/** Where a package can have files; the rest is refused when it is packed. */
const PLACES = /^((pack|mod|lua)\.json|(README|LICENSE|CHANGELOG|NOTICE)(\.md|\.txt|\.es\.md)?|scripts\/[\w.-]+\.lua|(i18n|data|ui|ui\/components|ui\/screens)\/[\w.-]+\.json|ui\/images\/[\w.-]+\.png|(media|docs|textures)\/[\w./-]+\.(png|jpg)|docs\/[\w./-]+\.md|(models|animations)\/[\w./-]+\.glb|textures\/[\w./-]+\.ktx2|sounds\/[\w./-]+\.(ogg|wav))$/;
const READ = /^(pack|mod|lua)\.json$|^data\/[^/]+\.json$|^i18n\/(en|es)\.json$/;

/** The files of ui/: a theme and the wheels are read against their schemas; of the others only the JSON. */
const THEME = /^ui\/([\w.-]+|(components|screens)\/[\w.-]+)\.json$/;

export function check(files: Files, rules: Rules, lang: Lang): Report {
  const d = new Desk(rules, lang);
  const reads = new Map<string, Read>();
  const unread: string[] = [];
  const ui: [string, Read][] = [];
  for (const [file, text] of files) {
    if (!READ.test(file)) {
      if (!PLACES.test(file)) d.no(file, undefined, 'a package cannot have this file here', 'un paquete no puede llevar este archivo aquí');
      else if (!file.startsWith('scripts/') && !THEME.test(file)) unread.push(file);
      if (!THEME.test(file)) continue;
    }
    try {
      const read = readJson(text, lang);
      if (!THEME.test(file)) reads.set(file, read);
      else ui.push([file, read]);
    } catch (e) {
      if (!(e instanceof JsonError)) throw e;
      d.problems.push({ level: 'no', file, line: e.line, text: e.message });
    }
  }
  const get = (file: string): [Read, string] | undefined => {
    const read = reads.get(file);
    return read && [read, files.get(file) ?? ''];
  };
  const [p, m, l] = [get('pack.json'), get('mod.json'), get('lua.json')];
  const pack = p && checkPack(d, ...p);
  if (m) checkMod(d, ...m, pack);
  for (const [file, read] of ui) {
    const kind = uiKind(file, read.value);
    if (kind) checkUi(d, file, read, kind, d.rules.ui as UiRules, pack?.id);
  }
  const script = l && checkLua(d, ...l, pack);
  const seen = new Set<string>();
  const targets: Target[] = [];
  const records: Named[] = [...reads].filter(([f]) => f.startsWith('data/')).flatMap(([f, r]) => checkData(d, f, r, pack, seen, targets));
  const english = checkTexts(d, reads, pack);
  // Alone, a file cannot be blamed for texts that nobody has given.
  checkAll(d, records, reads, files.has('i18n/en.json') || files.has('mod.json') ? pack : undefined, english, targets);
  checkScripts(d, files, script);
  if (files.has('mod.json') && !files.has('pack.json')) d.no('pack.json', undefined, 'it is missing: without it the game does not see the mod', 'falta: sin él, el juego no ve el mod');
  if (files.has('pack.json') && files.size > 1 && !files.has('mod.json')) d.look('mod.json', undefined, 'it is missing: the Launcher will show only the id, and it is needed to publish', 'falta: el Launcher solo mostrará el id, y hace falta para publicar');
  const scripts = [...files.keys()].filter((f) => f.startsWith('scripts/')).length;
  if (scripts && files.has('pack.json') && !files.has('lua.json')) d.no('lua.json', undefined, 'there are scripts and lua.json is missing', 'hay scripts y falta lua.json');
  if (records.length && files.has('pack.json') && !files.has('i18n/en.json') && files.size > 2) d.look('i18n/en.json', undefined, 'it is missing: the names of things are read from it', 'falta: de él se leen los nombres de las cosas');
  return { problems: d.problems.toSorted((a, b) => Number(a.level === 'look') - Number(b.level === 'look')), records: records.length, scripts, unread, whole: files.has('pack.json') };
}
