// A file as the site shows code, written in the browser: name, colours, copy and save.
import { INK, PARCHMENT } from '../../lib/code-theme.ts';
import { button, el, save, say } from './kit.ts';

type Ink = keyof typeof INK;
const JSON_WORDS = /("(?:\\.|[^"\\\n])*"?)(\s*:)?|\/\/[^\n]*|\/\*[\s\S]*?\*\/|-?\d[\w.+-]*|\b(?:true|false|null)\b/g;
const LUA_WORDS = /--\[\[[\s\S]*?\]\]|--[^\n]*|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|\b\d[\w.]*|\b(?:and|break|do|else|elseif|end|for|function|goto|if|in|local|not|or|repeat|return|then|until|while|true|false|nil)\b|\b[A-Za-z_]\w*(?=\()/g;

const inked = (text: string, ink: Ink): HTMLElement => {
  const s = el('span', '', text);
  s.style.setProperty('--shiki-dark', INK[ink]);
  s.style.setProperty('--shiki-light', PARCHMENT[ink]);
  return s;
};
function colour(text: string, lua: boolean): Node[] {
  const out: Node[] = [];
  let at = 0;
  for (const m of text.matchAll(lua ? LUA_WORDS : JSON_WORDS)) {
    const [t] = m;
    if (m.index > at) out.push(inked(text.slice(at, m.index), 'fg'));
    const c = t[0] ?? '';
    if (/^(--|\/)/.test(t)) out.push(inked(t, 'note'));
    else if (m[2] !== undefined) out.push(inked(m[1] ?? '', 'key'), inked(m[2], 'sign'));
    else if (c === '"' || c === "'") out.push(inked(t, 'text'));
    else if (/[-\d]/.test(c) || /^(true|false|null|nil)$/.test(t)) out.push(inked(t, 'num'));
    else out.push(inked(t, lua && text[m.index + t.length] === '(' ? 'call' : 'word'));
    at = m.index + t.length;
  }
  if (at < text.length) out.push(inked(text.slice(at), 'fg'));
  return out;
}

export function sheet(file: string, text: string): HTMLElement {
  const clean = text.trimEnd();
  const code = el('code', '', ...(/\.(json|lua)$/.test(file) ? colour(clean, file.endsWith('.lua')) : [clean]));
  const pre = el('pre', 'shiki', code);
  pre.tabIndex = 0;
  const copy = button(say('Copy', 'Copiar'), () => {}, '');
  copy.dataset.copy = '';
  return el('figure', 'code sheet', el('figcaption', '', el('span', 'name', file), copy, button(say('Save', 'Guardar'), () => save(file.split('/').at(-1) ?? file, text, 'text/plain'), '')), pre);
}
/** Several files, one in sight at a time. It keeps the one that was being read when the files are written again. */
export function binder(): { at: HTMLElement; show(files: Map<string, string>, first?: string): void } {
  const tabs = el('div', 'tabs');
  tabs.setAttribute('role', 'group');
  tabs.setAttribute('aria-label', say('Files', 'Archivos'));
  const body = el('div');
  const at = el('div', 'binder', tabs, body);
  let open = '';
  const show = (files: Map<string, string>, first?: string): void => {
    if (first && files.has(first)) open = first;
    if (!files.has(open)) open = [...files.keys()][0] ?? '';
    tabs.replaceChildren(
      ...[...files.keys()].map((f) => {
        const b = button(f, () => {
          open = f;
          show(files);
          tabs.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus();
        }, '');
        b.setAttribute('aria-pressed', String(f === open));
        return b;
      }),
    );
    body.replaceChildren(sheet(open, files.get(open) ?? ''));
  };
  return { at, show };
}
