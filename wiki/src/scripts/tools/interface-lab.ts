// The interface workshop: a theme written by moving things on a drawing of the HUD. The file is the only state: every
// control writes to it, and what is typed or opened in it is drawn again. Nothing is run and nothing leaves the browser.
import { type UiRules, checkUi } from '../../lib/check/interface.ts';
import { JsonError, readJson } from '../../lib/check/json.ts';
import { Desk, type Rules } from '../../lib/check/types.ts';
import { FONTS, SPANS, TOKENS } from '../../lib/playground/game.ts';
import { type Placed, type Table, changeOf, isTable, resolve, tidy, tokensOf } from '../../lib/playground/hud.ts';
import { type Lab, PLAY, type Play, low, valuesOf } from '../../lib/playground/lab.ts';
import { button, el, lang, load, must, num, save, say } from './kit.ts';
import { GROUPS, control } from './lab-fields.ts';
import { type Ground, draw } from './lab-stage.ts';
import { problemList } from './report.ts';

const out = must('[data-out]');
const lab = await load<Lab>(`/data/interface.${lang}.json`, out);

const SCREENS: [number, number][] = [[1280, 720], [1024, 768], [1920, 1080], [2560, 1080]];
const BLANK = (): Table => ({ schema: 1, id: 'my_mod:theme', name: 'my_mod:theme.name', extends: 'core:classic' });
const FILE = 'ui/theme.json';

function start(lab: Lab): void {
  const stage = must<SVGSVGElement & HTMLElement>('[data-stage]');
  const text = must<HTMLTextAreaElement>('[data-json]');
  const panes = { part: must('[data-pane=part]'), tokens: must('[data-pane=tokens]'), values: must('[data-pane=values]') };
  let theme: Table = BLANK();
  let chosen = 'core:hud.health';
  let screen = { w: 1280, h: 720 };
  let ground: Ground = 'day';
  const play: Play = { ...PLAY };
  const fraction = (binding: string): boolean => lab.values.find((b) => b.name === binding)?.type === 'fraction';
  const nameOf = (p: Placed): string => lab.parts.find((x) => x.id === p.id)?.name || p.id.slice(p.id.indexOf(':') + 1);
  const field = (name: string): string => lab.names.fields[name] ?? name;

  /** Draws everything again from the file. `typed`: the text is somebody's, and is left as they wrote it. */
  function render(typed = false): void {
    const parts = resolve(theme, lab.parts, screen);
    if (!parts.some((p) => p.id === chosen)) chosen = 'core:hud.health';
    const values = valuesOf(play);
    draw(stage, { screen, ground, parts, values, fraction, tokens: tokensOf(theme), chosen, nameOf, iconName: (i) => lab.names.icons[i] ?? i });
    const shown = tidy(theme);
    if (!typed) text.value = `${JSON.stringify(shown, null, 2)}\n`;
    inspector(parts);
    tokens();
    if (!typed) judge(text.value);
  }
  const change = (act: () => void): void => {
    act();
    render();
  };

  function inspector(parts: Placed[]): void {
    const p = parts.find((x) => x.id === chosen) as Placed;
    const c = (Array.isArray(theme.components) ? theme.components.filter(isTable) : []).find((x) => x.target === p.id) ?? {};
    const pick = el('select', 'field', ...parts.map((x) => Object.assign(el('option', '', `${nameOf(x)}${x.own ? ` · ${say('yours', 'tuyo')}` : ''}`), { value: x.id })));
    pick.value = chosen;
    pick.setAttribute('aria-label', say('The part to change', 'La pieza que se cambia'));
    pick.addEventListener('change', () => change(() => void (chosen = pick.value)));
    const about = lab.parts.find((x) => x.id === p.id);
    const may = p.own ? say('A gauge of your theme: it needs a shape and a value.', 'Un indicador de tu tema: necesita una forma y un valor.') : (about?.text ?? '');
    const head = el('div', 'lab-head', pick, el('p', 'faint small', el('code', '', p.id), ` · ${num(Math.round(p.w))}×${num(Math.round(p.h))} dp`), may ? el('p', 'small', may) : false);
    if (p.own) head.append(button(say('Remove this gauge', 'Quitar este indicador'), () => change(() => void (theme.components = (theme.components as unknown[]).filter((x) => !(isTable(x) && x.target === p.id)))), 'quiet'));
    const groups = GROUPS.map(([id, en, es, rows]) => {
      const mine = rows.filter((r) => r.shows(p));
      if (!mine.length) return false;
      const box = el('details', 'lab-group', el('summary', '', say(en, es)));
      box.open = id === 'place' || id === 'drawing';
      box.dataset.group = id;
      for (const r of mine)
        box.append(
          control(r.kind, field(r.name), r.get(p, c), r.said(c), (v) => change(() => r.set(changeOf(theme, p.id), v, p)), {
            ...(r.span && { span: r.span }),
            ...(r.step && { step: r.step }),
            ...(r.choices && { choices: r.choices(lab, p) }),
            code: r.name,
          }),
        );
      return box;
    });
    // What was open stays open while a value changes.
    const open = new Map([...panes.part.querySelectorAll<HTMLDetailsElement>('details')].map((d) => [d.dataset.group, d.open]));
    for (const g of groups) if (g && open.has(g.dataset.group)) g.open = open.get(g.dataset.group) === true;
    panes.part.replaceChildren(head, ...groups.filter((g) => g !== false));
  }
  function tokens(): void {
    const said = isTable(theme.tokens) ? theme.tokens : {};
    const now = tokensOf(theme);
    const set = (name: string, v: string | number | boolean | undefined): void =>
      change(() => {
        const all = isTable(theme.tokens) ? theme.tokens : ((theme.tokens = {}) as Table);
        if (v === undefined) delete all[name];
        else all[name] = v;
      });
    panes.tokens.replaceChildren(
      ...Object.keys(TOKENS).map((name) => {
        const span = SPANS.theme[`tokens.${name}`];
        const kind = name.startsWith('color.') ? 'colour' : name.startsWith('font.') ? 'choice' : 'number';
        return control(kind, field(name), now[name] ?? '', name in said, (v) => set(name, v), { ...(span && { span, step: 0.05 }), choices: FONTS.map((f) => [f, lab.names.fonts[f] ?? f]), code: name });
      }),
    );
  }
  function simulator(): void {
    const slide = (name: string, key: keyof Play, min: number, max: number, step: number): HTMLElement => {
      const input = el('input');
      input.type = 'range';
      [input.min, input.max, input.step, input.value] = [String(min), String(max), String(step), String(play[key])];
      const shown = el('output', 'num', '');
      const tell = (): void => void (shown.textContent = max === 1 ? `${Math.round(Number(play[key]) * 100)}%` : num(Number(play[key])));
      input.addEventListener('input', () => {
        (play[key] as number) = Number(input.value);
        tell();
        render(document.activeElement === text);
        table();
      });
      tell();
      return el('label', 'lab-slide', el('span', '', name), input, shown);
    };
    const tick = (name: string, key: 'combat' | 'building'): HTMLElement => {
      const input = el('input');
      input.type = 'checkbox';
      input.addEventListener('change', () => {
        play[key] = input.checked;
        render();
        table();
      });
      return el('label', 'tick', input, el('span', '', name));
    };
    const list = el('div', 'scroll');
    const table = (): void => {
      const now = valuesOf(play);
      list.replaceChildren(
        el(
          'table',
          'stack spec lab-values',
          el('tbody', '', ...lab.values.map((b) => {
            const v = now[b.name] ?? 0;
            const state = low(b.name, v);
            return el('tr', '', el('th', '', el('code', '', b.name), el('small', '', b.text)), el('td', `num${state ? ' warn' : ''}`, b.type === 'fraction' ? num(Math.round(v * 1000) / 1000) : num(Math.round(v * 10) / 10), b.unit ? el('small', '', ` ${b.unit}`) : false));
          })),
        ),
      );
    };
    const body = lab.names.fields;
    panes.values.replaceChildren(
      slide(body['color.health'] ?? 'health', 'health', 0, 1, 0.01),
      slide(body['color.stamina'] ?? 'stamina', 'stamina', 0, 1, 0.01),
      slide(body['color.hunger'] ?? 'hunger', 'hunger', 0, 1, 0.01),
      slide(body['color.thirst'] ?? 'thirst', 'thirst', 0, 1, 0.01),
      slide(body['color.temperature'] ?? 'temperature', 'temperature', 0, 1, 0.01),
      slide(say('Wet clothes', 'Ropa mojada'), 'wetness', 0, 1, 0.01),
      slide(say('Breath', 'Aliento'), 'breath', 0, 1, 0.01),
      slide(say('Seen by animals', 'Visto por los animales'), 'stealth', 0, 1, 0.01),
      slide(say('Points of a full body', 'Puntos de un cuerpo lleno'), 'full', 50, 200, 5),
      slide(say('Slot of the bar', 'Hueco de la barra'), 'slot', 0, 10, 1),
      slide(say('Heading', 'Rumbo'), 'heading', 0, 359, 1),
      slide(say('Hour', 'Hora'), 'hour', 0, 24, 0.25),
      slide(say('Day of the year', 'Día del año'), 'day', 1, play.yearDays, 1),
      slide(say('Lit part of the moon', 'Parte iluminada de la luna'), 'moon', 0, 1, 0.01),
      slide(say('Sun above the horizon', 'Sol sobre el horizonte'), 'sun', -60, 60, 1),
      el('div', 'lab-ticks', tick(say('Weapon drawn', 'Arma en la mano'), 'combat'), tick(say('Building', 'Construyendo'), 'building')),
      el('h3', '', say('Every value, now', 'Todos los valores, ahora')),
      list,
    );
    table();
  }
  /** What the checker says of the text as it stands. */
  function judge(source: string): boolean {
    const d = new Desk({ ui: lab.schemas } as unknown as Rules, lang);
    try {
      const read = readJson(source, lang);
      checkUi(d, FILE, read, 'theme', lab.schemas as UiRules);
      if (isTable(read.value)) theme = read.value as Table;
    } catch (e) {
      if (!(e instanceof JsonError)) throw e;
      d.problems.push({ level: 'no', file: FILE, line: e.line, text: e.message });
    }
    const wrong = d.problems.some((p) => p.level === 'no');
    const head = el('p', d.problems.length ? 'note warn' : 'note', d.problems.length ? say('The file has something to look at.', 'El archivo tiene algo que mirar.') : say('Every name and value of the file is one the game reads. The game itself is asked with utmark-mod validate.', 'Todos los nombres y valores del archivo son de los que lee el juego. Al propio juego se le pregunta con utmark-mod validate.'));
    out.replaceChildren(head, ...problemList(d.problems, new Map([[FILE, source]])));
    return !wrong;
  }
  let waiting = 0;
  text.addEventListener('input', () => {
    clearTimeout(waiting);
    waiting = window.setTimeout(() => {
      const before = theme;
      if (judge(text.value) && theme !== before) render(true);
    }, 300);
  });
  const take = (source: string): void => {
    text.value = source;
    if (judge(source)) render(true);
  };

  // The stage: a click chooses a part, a drag moves it.
  let held: { id: string; x: number; y: number; ox: number; oy: number; moved: boolean } | undefined;
  stage.addEventListener('pointerdown', (e) => {
    const id = (e.target as Element).closest<SVGGElement>('[data-part]')?.dataset.part;
    if (!id) return;
    const p = resolve(theme, lab.parts, screen).find((x) => x.id === id);
    if (!p) return;
    chosen = id;
    held = p.may.includes('move') ? { id, x: e.clientX, y: e.clientY, ox: p.ox, oy: p.oy, moved: false } : undefined;
    stage.setPointerCapture(e.pointerId);
    render();
  });
  stage.addEventListener('pointermove', (e) => {
    if (!held) return;
    const k = screen.w / stage.getBoundingClientRect().width;
    const [dx, dy] = [Math.round((e.clientX - held.x) * k), Math.round((e.clientY - held.y) * k)];
    if (!held.moved && Math.abs(dx) + Math.abs(dy) < 3) return;
    held.moved = true;
    changeOf(theme, held.id).offset = [held.ox + dx, held.oy + dy];
    render();
  });
  const drop = (): void => void (held = undefined);
  stage.addEventListener('pointerup', drop);
  stage.addEventListener('pointercancel', drop);
  stage.addEventListener('keydown', (e) => {
    const by: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const step = by[e.key];
    const p = resolve(theme, lab.parts, screen).find((x) => x.id === chosen);
    if (!step || !p?.may.includes('move')) return;
    e.preventDefault();
    const far = e.shiftKey ? 10 : 1;
    change(() => void (changeOf(theme, chosen).offset = [p.ox + step[0] * far, p.oy + step[1] * far]));
  });

  const from = must<HTMLSelectElement>('[name=from]');
  for (const mod of Object.keys(lab.themes)) from.append(Object.assign(el('option', '', mod), { value: mod }));
  from.addEventListener('change', () => change(() => void (theme = from.value ? (structuredClone(lab.themes[from.value]) as Table) : BLANK())));
  const size = must<HTMLSelectElement>('[name=screen]');
  for (const [w, h] of SCREENS) size.append(Object.assign(el('option', '', `${w} × ${h}`), { value: `${w}x${h}` }));
  size.addEventListener('change', () => {
    const [w, h] = size.value.split('x').map(Number) as [number, number];
    change(() => void (screen = { w, h }));
  });
  const over = must<HTMLSelectElement>('[name=ground]');
  over.addEventListener('change', () => change(() => void (ground = over.value as Ground)));
  must('[data-add]').addEventListener('click', () =>
    change(() => {
      const space = String(theme.id ?? 'my_mod:theme').split(':')[0] || 'my_mod';
      let n = 1;
      const all = (Array.isArray(theme.components) ? theme.components : []).filter(isTable);
      while (all.some((c) => c.target === `${space}:gauge_${n}`)) n++;
      chosen = `${space}:gauge_${n}`;
      Object.assign(changeOf(theme, chosen), { type: 'ring', binding: 'world.time.day_fraction', anchor: 'top_left', offset: [24 + 76 * (n - 1), 24], size: [64, 64], style: { label: 'percent' } });
    }),
  );
  must<HTMLInputElement>('[data-open]').addEventListener('change', async (e) => {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    // A theme is at most 256 KiB; what is larger is not one.
    if (file && file.size <= 256 * 1024) take(await file.text());
    else if (file) out.replaceChildren(el('p', 'note warn', say('That file is over 256 KiB: the game would not read it as a theme.', 'Ese archivo pasa de 256 KiB: el juego no lo leería como tema.')));
  });
  must('[data-save]').addEventListener('click', () => save('theme.json', text.value));
  must('[data-copy]').addEventListener('click', (e) => {
    void navigator.clipboard.writeText(text.value).then(() => {
      const b = e.target as HTMLElement;
      const was = b.textContent;
      b.textContent = say('Copied', 'Copiado');
      setTimeout(() => void (b.textContent = was), 1500);
    });
  });
  must('[data-clear]').addEventListener('click', () => {
    from.value = '';
    change(() => void (theme = BLANK()));
  });
  simulator();
  render();
}

if (lab) start(lab);
