// Reads Lua without running it and compares it with the published contract: which functions, events and
// fields it names, on which side and how many arguments it passes. utmark-mod does the real validation.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const data = (path) => JSON.parse(readFileSync(join(import.meta.dirname, '..', '..', 'src', 'data', path), 'utf8'));
const lua = data('generated/lua.json');
const events = data('editorial/events.json');
const sides = new Map(data('generated/engine.json').events.map((e) => [e.name, { both: 'B', server: 'S', client: 'C' }[e.side]]));
const structures = data('editorial/structures.json');
const functions = new Map(lua.functions.map((f) => [f.name, f]));

const fieldsOf = new Map();
for (const s of structures)
  for (const fn of s.from) fieldsOf.set(fn, new Set([...(fieldsOf.get(fn) ?? []), ...s.fields.map((f) => f.name)]));

/** Splits at the top-level commas, minding strings and brackets. */
export function splitTop(text) {
  const parts = [];
  let depth = 0;
  let quote = '';
  let current = '';
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (c === '\\') current += text[i++];
      else if (c === quote) quote = '';
    } else if (c === '"' || c === "'") quote = c;
    else if ('([{'.includes(c)) depth++;
    else if (')]}'.includes(c)) depth--;
    else if (c === ',' && depth === 0) {
      parts.push(current);
      current = '';
      continue;
    }
    current += text[i];
  }
  if (current.trim()) parts.push(current);
  return parts;
}

/** The text between the bracket at `open` and its partner. */
function inside(text, open) {
  let depth = 0;
  let quote = '';
  for (let i = open; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (c === '\\') i++;
      else if (c === quote) quote = '';
    } else if (c === '"' || c === "'") quote = c;
    else if (c === '(') depth++;
    else if (c === ')' && --depth === 0) return text.slice(open + 1, i);
  }
  return text.slice(open + 1);
}

const bare = (code) => code.replace(/--\[\[[\s\S]*?\]\]/g, '').replace(/--[^\n]*/g, '');

export function usedFunctions(code) {
  const text = bare(code);
  const alias = /local\s+(\w+)\s*=\s*utmark\b(?!\.)/.exec(text)?.[1];
  const names = alias ? `(?:utmark|${alias})` : 'utmark';
  const found = [];
  for (const m of text.matchAll(new RegExp(`\\b${names}\\.(\\w+)\\.(\\w+)\\s*(\\()?`, 'g'))) {
    const open = m[3] ? m.index + m[0].length - 1 : -1;
    const whole = open < 0 ? '' : inside(text, open);
    // A function written in place has commas of its own: it counts as one argument with all that follows.
    const from = whole.search(/\bfunction\s*\(/);
    const args = from < 0 ? splitTop(whole) : [...splitTop(whole.slice(0, from).replace(/,\s*$/, '')), whole.slice(from)];
    found.push({ name: `${m[1]}.${m[2]}`, at: m.index, args: open < 0 ? undefined : args });
  }
  return { text, found };
}

/** Problems of a script for one side: 'S', 'C' or 'B' (it runs on both and looks at the context). */
export function problems(code, side, permissions) {
  const { text, found } = usedFunctions(code);
  const out = [];
  for (const use of found) {
    const f = functions.get(use.name);
    if (!f) {
      out.push(`${use.name} does not exist`);
      continue;
    }
    if (side !== 'B' && f.side !== 'B' && f.side !== side) out.push(`${use.name} is not available on side ${side}`);
    if (permissions && f.permission && !permissions.includes(f.permission)) out.push(`${use.name} needs ${f.permission}`);
    if (use.args) {
      const all = splitTop(f.args);
      const least = all.filter((p) => !/^\w+\?/.test(p.trim())).length;
      if (use.args.length < least || use.args.length > all.length) out.push(`${use.name} takes ${f.args || 'nothing'}`);
    }
    if (/^events\.(on|once|filter)$/.test(use.name) && use.args) {
      const event = /^\s*"([^"]+)"/.exec(use.args[0])?.[1];
      if (!event) continue;
      const known = events[event];
      if (!known) {
        out.push(`event ${event} does not exist`);
        continue;
      }
      const its = sides.get(event);
      if (side !== 'B' && its && its !== 'B' && its !== side) out.push(`event ${event} is not raised on side ${side}`);
      const names = new Set(known.fields.map((x) => x.name));
      if (use.name === 'events.filter' && !names.has(/"([^"]+)"/.exec(use.args[1])?.[1])) out.push(`${event} has no such field to filter`);
      const body = /^\s*function\s*\(\s*(\w+)\s*\)([\s\S]*)$/.exec(use.args.find((a) => /^\s*function/.test(a)) ?? '');
      if (body)
        for (const m of body[2].matchAll(new RegExp(`(?<![\\w.])${body[1]}\\.(\\w+)`, 'g')))
          if (!names.has(m[1])) out.push(`${event} has no field ${m[1]}`);
    }
  }
  for (const m of text.matchAll(/local\s+(\w+)\s*=\s*\w+\.(\w+\.\w+)\s*\(/g)) {
    const known = fieldsOf.get(m[2]);
    if (!known) continue;
    const rest = text.slice(m.index + m[0].length);
    const until = rest.search(new RegExp(`local\\s+${m[1]}\\b`));
    const scope = until < 0 ? rest : rest.slice(0, until);
    for (const u of scope.matchAll(new RegExp(`(?<![\\w.:])${m[1]}\\.(\\w+)`, 'g')))
      if (!known.has(u[1])) out.push(`${m[2]} gives no ${u[1]}`);
  }
  for (const m of text.matchAll(/(?<![\w.:])(print|pairs|ipairs|tostring|tonumber|require|math|string|table|os|io|pcall|error|type)\s*[.(]/g))
    out.push(`${m[1]} does not exist in a script`);
  return out;
}

/** The permissions a script uses, in the order of the contract. */
export const permissionsOf = (code) => {
  const used = new Set(usedFunctions(code).found.map((u) => functions.get(u.name)?.permission).filter(Boolean));
  if (used.size && /dialogue\.(offer|submit)/.test(code)) used.add('ui');
  return lua.permissions.map((p) => p.id).filter((id) => used.has(id));
};
export { functions };
