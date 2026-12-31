// The form of a new mod: every answer is written at once into the files at its side.
import { needsCommand, permissionsFor } from '../../lib/check/script.ts';
import { check } from '../../lib/check/index.ts';
import { type Rules, isPackId, isRange, isVersion } from '../../lib/check/types.ts';
import { PARTS, type Start, plants, scopeOf, starter, worldContent } from '../../lib/starter.ts';
import { zip } from '../../lib/zip.ts';
import { button, el, lang, load, must, save, say } from './kit.ts';
import { problemList } from './report.ts';
import { binder } from './sheet.ts';

const out = must('[data-out]');
const rules = await load<Rules>(`/data/rules.${lang}.json`, out);
if (rules) start(rules);

function start(rules: Rules): void {
  const form = must<HTMLFormElement>('form');
  const field = (name: string): HTMLInputElement => must<HTMLInputElement>(`[name="${name}"]`, form);
  const value = (name: string): string => field(name).value.trim();
  const rows = must('[data-deps]');
  const permits = must('[data-permissions]');
  const book = binder();
  const get = must<HTMLButtonElement>('[data-get]');
  const state = must('[data-state]');
  out.replaceChildren(book.at);
  let last = new Map<string, string>();
  let scope = '';

  const asked = (): string[] => [...permits.querySelectorAll<HTMLInputElement>('input:checked')].map((x) => x.value);
  const add = (): void => {
    const id = el('input', 'field');
    id.placeholder = say('other_mod', 'otro_mod');
    id.setAttribute('aria-label', say('Id of the mod', 'Id del mod'));
    const range = el('input', 'field');
    range.value = '^1.0.0';
    range.setAttribute('aria-label', say('Versions that serve', 'Versiones que sirven'));
    const row = el('div', '', id, range, button(say('Remove', 'Quitar'), () => {
      row.remove();
      show();
    }, 'quiet'));
    rows.append(row);
    id.focus();
  };
  must('[data-add]').addEventListener('click', add);

  /** Tells what is wrong at the side of its box. */
  const mark = (name: string, right: boolean, text: string): void => {
    const input = field(name);
    input.classList.toggle('bad', !right);
    input.setAttribute('aria-invalid', String(!right));
    const label = input.closest('label') as HTMLElement;
    const hint = label.querySelector<HTMLElement>('.wrong');
    if (right) hint?.remove();
    else if (!hint) label.append(el('p', 'hint wrong', text));
  };
  function read(): Start {
    const parts = PARTS.filter((p) => field(`part-${p}`).checked);
    const dependencies: Record<string, string> = {};
    for (const row of rows.children) {
      const [id, range] = [...row.querySelectorAll('input')];
      if (!id || !range) continue;
      id.classList.toggle('bad', id.value !== '' && !isPackId(id.value));
      range.classList.toggle('bad', !isRange(range.value));
      if (isPackId(id.value) && isRange(range.value)) dependencies[id.value] = range.value;
    }
    const s = {
      id: value('id'),
      version: value('version'),
      name: { en: value('name-en'), es: value('name-es') },
      summary: { en: value('summary-en'), es: value('summary-es') },
      author: value('author'),
      license: value('license'),
      category: value('category'),
      gameVersion: value('game'),
      spanish: field('spanish').checked,
      parts,
      plants: plants.filter((plant) => field('plant-' + plant.file).checked).map((plant) => plant.file),
      scope: value('scope') as Start['scope'],
      api: value('api'),
      permissions: asked(),
      dependencies,
    };
    return { ...s, scope: scopeOf(s) };
  }
  /** Only the permissions that this side of the game has. */
  function offer(s: Start): void {
    const now = `${s.api} ${s.scope}`;
    if (now === scope) return;
    const before = asked();
    scope = now;
    permits.replaceChildren(
      ...permissionsFor(rules, s.api, s.scope)
        .map((p) => {
          const box = el('input');
          box.type = 'checkbox';
          box.value = p;
          box.checked = before.includes(p);
          return el('label', 'tick', box, el('span', '', el('code', '', p), ` ${rules.permissions.find((x) => x.id === p)?.text ?? ''}`));
        }),
    );
  }
  function show(): void {
    const s = read();
    must('[data-folder]').textContent = isPackId(s.id) ? s.id : say('my_mod', 'mi_mod');
    const script = s.parts.includes('script');
    must('[data-script]').hidden = !script;
    for (const x of form.querySelectorAll<HTMLElement>('[data-es]')) x.hidden = !s.spanish;
    const world = worldContent(s);
    const only = must<HTMLOptionElement>('option[value=client]', field('scope'));
    only.disabled = world;
    must('[data-why]').hidden = !world;
    if (world && value('scope') === 'client') field('scope').value = 'shared';
    offer(s);
    s.permissions = asked();
    if (s.permissions.some(needsCommand) && !s.permissions.includes('commands')) {
      must<HTMLInputElement>('input[value=commands]', permits).checked = true;
      s.permissions.push('commands');
    }
    mark('id', isPackId(s.id), say('Lower case letters, digits and underscores, without spaces.', 'Minúsculas, cifras y guiones bajos, sin espacios.'));
    mark('version', isVersion(s.version), say('Three numbers, such as 0.1.0', 'Tres números, como 0.1.0'));
    mark('game', s.gameVersion === '' || isRange(s.gameVersion), say('Such as >=0.2.0; it cannot name an Alpha.', 'Como >=0.2.0; no puede nombrar una Alpha.'));
    last = starter(s);
    book.show(last);
    const found = check(last, rules, lang).problems;
    const wrong = found.filter((p) => p.level === 'no');
    get.disabled = wrong.length > 0;
    state.replaceChildren(...(found.length ? problemList(found) : [el('p', 'faint small sans', say('Well written. Check it with utmark-mod validate before you play.', 'Bien escrito. Compruébalo con utmark-mod validate antes de jugar.'))]));
  }
  form.addEventListener('input', show);
  form.addEventListener('submit', (e) => e.preventDefault());
  get.addEventListener('click', () => {
    const id = value('id');
    save(`${id}.zip`, zip([...last].map(([name, text]) => ({ name: `${id}/${name}`, data: new TextEncoder().encode(text) }))), 'application/zip');
  });
  show();
}
