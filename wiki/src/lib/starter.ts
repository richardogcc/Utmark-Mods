// The folder of a new mod: the same first files that `utmark-mod create` writes, with what the author has filled in.
import examples from '../data/generated/plant-starters.json' with { type: 'json' };
import type { Fields, Files, Json } from './check/types.ts';
import { pretty } from './pretty.ts';

export const plants = examples.plants;
export const PARTS = ['item', 'recipe', 'piece', 'crop', 'script'] as const;
export type Part = (typeof PARTS)[number];
export interface Start {
  id: string;
  version: string;
  name: Record<'en' | 'es', string>;
  summary: Record<'en' | 'es', string>;
  author: string;
  license: string;
  category: string;
  gameVersion: string;
  /** Whether it has texts in Spanish too. English is the base of every mod. */
  spanish: boolean;
  parts: Part[];
  plants?: string[];
  scope: 'shared' | 'server' | 'client';
  api: string;
  permissions: string[];
  dependencies: Record<string, string>;
}
interface Piece {
  file: string;
  data: Fields;
  texts: [key: string, en: string, es: string][];
}
const amount = (item: string, count: number): Fields => ({ item, count });
const parts = (id: string): Record<Exclude<Part, 'script'>, Piece> => ({
  item: {
    file: 'items',
    data: { 'core:item': [{ id: `${id}:carved_token`, name: `${id}:item.carved_token.name`, description: `${id}:item.carved_token.description`, stack_max: 20, weight_g: 40, category: 'misc' }] },
    texts: [
      ['item.carved_token.name', 'Carved token', 'Ficha tallada'],
      ['item.carved_token.description', 'A small piece of wood with a mark on it.', 'Un trocito de madera con una marca.'],
    ],
  },
  recipe: {
    file: 'recipes',
    data: { 'core:recipe': [{ id: `${id}:cordage_from_bark`, name: `${id}:recipe.cordage_from_bark.name`, inputs: [amount('core:bark', 4)], outputs: [amount('core:cordage', 2)], ticks: 240 }] },
    texts: [['recipe.cordage_from_bark.name', 'Cordage from much bark', 'Cordaje con mucha corteza']],
  },
  piece: {
    file: 'pieces',
    data: {
      'core:piece': [
        {
          id: `${id}:low_fence`,
          name: `${id}:piece.low_fence.name`,
          description: `${id}:piece.low_fence.description`,
          shape: 'wall',
          category: 'core:build.walls',
          catalogue_icon: 'core:stick',
          size_x_mm: 2000,
          size_y_mm: 700,
          size_z_mm: 200,
          cost: [amount('core:stick', 6), amount('core:cordage', 1)],
          refund_milli: 500,
          snap_mm: 1000,
          order: 60,
        },
      ],
    },
    texts: [
      ['piece.low_fence.name', 'Low fence', 'Cerca baja'],
      ['piece.low_fence.description', 'Keeps hens out of the beds.', 'Para que las gallinas no entren en los bancales.'],
    ],
  },
  crop: {
    file: 'farm',
    data: {
      'core:producer': [
        {
          id: `${id}:late_carrot`,
          name: `${id}:crop.late_carrot.name`,
          piece: 'core:garden_plot',
          inputs: [amount('core:carrot_seed', 1)],
          outputs: [amount('core:carrot', 3), amount('core:carrot_seed', 1)],
          minutes: 2400,
          capacity: 1,
          order: 9,
          season_pct: { 'core:season.var': 90, 'core:season.sumar': 100, 'core:season.haust': 100, 'core:season.vetr': 0 },
        },
      ],
    },
    texts: [['crop.late_carrot.name', 'Late carrot', 'Zanahoria tardía']],
  },
});
const SCRIPT = {
  shared: `-- This file runs twice: on the server, which decides, and in the game of each player, which shows.
if utmark.mods.context() == "client" then
    utmark.events.on("core:player.joined", function(event)
        utmark.ui.notify("Welcome " .. utmark.players.name(event.player))
    end)
end
`,
  client: `-- This file runs in the game of each player: it can show things, not change the world.
utmark.events.on("core:player.joined", function(event)
    utmark.ui.notify("Welcome " .. utmark.players.name(event.player))
end)
`,
  server: `-- This file runs on the server, which decides what happens in the world.
utmark.events.on("core:player.joined", function(event)
    utmark.log.info(utmark.players.name(event.player) .. " has joined")
end)
`,
};
const LICENSES: Record<string, (s: Start, year: number) => string> = {
  MIT: (s, year) => `MIT License

Copyright (c) ${year} ${s.author || 'the author'}

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`,
  'CC-BY-4.0': (s, year) => `${s.name.en || s.id}
Copyright (c) ${year} ${s.author || 'the author'}

This work is licensed under the Creative Commons Attribution 4.0 International
License. The full text is at https://creativecommons.org/licenses/by/4.0/legalcode
`,
  'CC0-1.0': (s) => `${s.name.en || s.id}, by ${s.author || 'the author'}

The author has waived all rights to this work under CC0 1.0 Universal. The full
text is at https://creativecommons.org/publicdomain/zero/1.0/legalcode
`,
};
export const licenses = (): string[] => Object.keys(LICENSES);

/** What the pack affects: a script of the client alone changes only what is seen. */
const affects = (s: Start): string[] => (s.parts.length === 1 && s.parts[0] === 'script' && s.scope === 'client' ? ['presentation'] : ['simulation', 'presentation']);
/** A script of the client alone cannot live with things that change the world. */
export const worldContent = (s: Pick<Start, 'parts' | 'plants'>) => !!s.plants?.length || s.parts.some((p) => p !== 'script');
export const scopeOf = (s: Pick<Start, 'parts' | 'plants' | 'scope'>): Start['scope'] => (s.scope === 'client' && worldContent(s) ? 'shared' : s.scope);

export function starter(given: Start, year = new Date().getFullYear()): Files {
  const s: Start = { ...given, scope: scopeOf(given) };
  const both = <T>(en: T, es: T): Record<string, T> => (s.spanish ? { en, es } : { en });
  const what = affects(s);
  const files: Files = new Map();
  const put = (file: string, v: Json): void => void files.set(file, pretty(v));
  put('pack.json', { id: s.id, version: s.version, api: 1, affects: what, dependencies: { core: '^0.1.0', ...s.dependencies } });
  put('mod.json', {
    format: 1,
    name: both(s.name.en || s.id, s.name.es || s.name.en || s.id),
    summary: both(s.summary.en, s.summary.es || s.summary.en),
    description: both(s.summary.en, s.summary.es || s.summary.en),
    features: both<Json>([], []),
    author: s.author,
    category: s.category,
    tags: [],
    gameVersion: s.gameVersion,
    multiplayer: what.includes('simulation') ? 'required' : 'optional',
    permissions: [],
    license: s.license,
    links: {},
    changes: [{ version: s.version, text: both<Json>(['The first version.'], ['La primera versión.']) }],
  });
  const texts: Piece['texts'] = [];
  for (const p of PARTS) {
    if (!s.parts.includes(p)) continue;
    if (p === 'script') {
      const own = s.scope === 'server' ? [] : ['ui'];
      put('lua.json', { api: s.api, scope: s.scope, revision: 1, entries: ['scripts/main.lua'], permissions: [...new Set([...own, ...s.permissions])] });
      files.set('scripts/main.lua', SCRIPT[s.scope]);
    } else {
      const { file, data, texts: t } = parts(s.id)[p];
      put(`data/${file}.json`, data);
      texts.push(...t);
    }
  }
  for (const plant of plants) {
    if (!s.plants?.includes(plant.file)) continue;
    // Replace complete namespaces in values, including the journal's event match.
    // User input must never be interpolated into raw JSON or a file name.
    const rows = JSON.parse(JSON.stringify(plant.data), (_, v: Json) =>
      typeof v === 'string' && v.startsWith(examples.prefix) ? s.id + ':' + v.slice(examples.prefix.length) : v);
    put('data/' + plant.file + '.json', rows);
    for (const key of ['name', 'description'] as const) {
      texts.push([plant.file + '.' + key, plant[key].en, plant[key].es]);
    }
  }
  if (texts.length) {
    put('i18n/en.json', Object.fromEntries(texts.map(([k, en]) => [`${s.id}:${k}`, en])));
    if (s.spanish) put('i18n/es.json', Object.fromEntries(texts.map(([k, , es]) => [`${s.id}:${k}`, es])));
  }
  files.set('README.md', readme(s));
  const licence = LICENSES[s.license];
  if (licence) files.set('LICENSE.txt', licence(s, year));
  return files;
}
function readme(s: Start): string {
  const commands = ['utmark-mod validate ' + s.id];
  if (s.plants?.length) commands.push('utmark-mod flora validate ' + s.id);
  if (s.parts.includes('script')) commands.push('utmark-mod test ' + s.id);
  commands.push('utmark-mod package ' + s.id);
  const lines = [`# ${s.name.en || s.id}`, s.summary.en, `A mod for Utmark${s.author ? ` by ${s.author}` : ''}.`, '## Try it',
    `Run these commands from the folder that contains \`${s.id}\`.`, ['```sh', ...commands, '```'].join('\n'), '## Licence', s.license || 'Not decided yet.'];
  if (s.spanish) lines.push('---', `# ${s.name.es || s.name.en || s.id}`, s.summary.es || s.summary.en, `Un mod para Utmark${s.author ? ` de ${s.author}` : ''}. Se prueba con las órdenes de arriba, desde la carpeta que contiene \`${s.id}\`.`);
  return `${lines.filter(Boolean).join('\n\n')}\n`;
}
