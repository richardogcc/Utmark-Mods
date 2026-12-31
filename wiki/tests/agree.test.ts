// The checker of the browser beside the real tool: both must refuse the same mods. It runs when UTMARK_MOD names the
// utmark-mod of an installed game: UTMARK_MOD=/path/to/utmark-mod npm test
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { check } from '../src/lib/check/index.ts';
import type { Fields, Files } from '../src/lib/check/types.ts';
import { rules } from '../src/lib/rules.ts';

const tool = process.env.UTMARK_MOD;
/** What only the whole game can tell: it needs every record and text loaded together. */
const BEYOND = ['a text of the game that does not exist', 'no tool that stands in', 'two producers without inputs in one piece'];
const pack: Fields = {id:'my_mod',version:'0.1.0',api:1,affects:['simulation','presentation'],dependencies:{core:'^0.1.0'}};
const mod: Fields = {format:1,name:{en:'a',es:'b'},summary:{en:'a',es:'b'},author:'x',license:'MIT',category:'other',multiplayer:'required'};
const item: Fields = {id:'my_mod:thing',name:'my_mod:item.thing.name',weight_g:40};
const piece: Fields = {id:'my_mod:p',name:'my_mod:item.thing.name',shape:'wall',size_x_mm:2000,size_y_mm:700,size_z_mm:200,cost:[{item:'core:stick',count:2}]};
const recipe: Fields = {id:'my_mod:r',name:'my_mod:item.thing.name',inputs:[{item:'core:stick',count:2}],outputs:[{item:'my_mod:thing',count:1}]};
const lua: Fields = {api:'1.0.0-rc.5',scope:'server',entries:['scripts/main.lua'],permissions:[],revision:1};
interface Mod {
  pack: Fields;
  mod: Fields;
  item: Fields;
  recipes: Fields[];
  pieces: Fields[];
  extra: Fields;
  lua?: Fields;
  code: string;
  en: Fields;
  es: Fields;
}
const base = (): Mod => ({ pack: { ...pack }, mod: { ...mod }, item: { ...item }, recipes: [], pieces: [], extra: {}, code: 'local a = 1', en: { 'my_mod:item.thing.name': 'T' }, es: { 'my_mod:item.thing.name': 'C' } });
const CASES: [string, (b: Mod) => void][] = [
  ['all right', () => {}],
  ['a file that cannot go', (b) => {b.code='a stray file'}],
  ['a version of two numbers', (b) => {b.pack.version='0.1'}],
  ['a version with a zero in front', (b) => {b.pack.version='0.01.0'}],
  ['two spaces in a range', (b) => {b.pack.dependencies={core:'>=0.1.0  <2.0.0'}}],
  ['a range of two bounds', (b) => {b.pack.dependencies={core:'>=0.1.0 <2.0.0'}}],
  ['no dependency on core', (b) => {b.pack.dependencies={}}],
  ['it affects nothing', (b) => {b.pack.affects=[]}],
  ['an unknown field in pack.json', (b) => {b.pack.name='x'}],
  ['an override of nothing', (b) => {b.pack.overrides=['core:nothing']}],
  ['an override of a record', (b) => {b.pack.overrides=['core:club']}],
  ['after is not a list', (b) => {b.pack.after='x'}],
  ['an unknown category', (b) => {b.mod.category='wat'}],
  ['optional with simulation', (b) => {b.mod.multiplayer='optional'}],
  ['an Alpha in gameVersion', (b) => {b.mod.gameVersion='>=0.2.0-alpha.3'}],
  ['a permission of Lua in mod.json', (b) => {b.mod.permissions=['ui']}],
  ['a link without https', (b) => {b.mod.links={web:'http://x.y'}}],
  ['a good link', (b) => {b.mod.links={web:'https://x.y'}}],
  ['a change without a version', (b) => {b.mod.changes=[{version:'1',text:{}}]}],
  ['no name', (b) => {delete b.mod.name}],
  ['an empty name', (b) => {b.mod.name={}}],
  ['no author', (b) => {b.mod.author=''}],
  ['another format', (b) => {b.mod.format=2}],
  ['a number in tags', (b) => {b.mod.tags=[1]}],
  ['a negative weight', (b) => {b.item.weight_g=-1}],
  ['a weight with decimals', (b) => {b.item.weight_g=1.5}],
  ['a tag in capitals', (b) => {b.item.tags=['A']}],
  ['a tag with a digit', (b) => {b.item.tags=['stone2']}],
  ['a stack that wears', (b) => {b.item.durability=3;b.item.stack_max=2}],
  ['it spoils into nothing', (b) => {b.item.fresh_hours=3}],
  ['a salvage station alone', (b) => {b.item.salvage_station='forge'}],
  ['salvage', (b) => {b.item.salvage_returns=[{item:'core:stick',count:1}]}],
  ['empty salvage', (b) => {b.item.salvage_returns=[]}],
  ['salvage of itself', (b) => {b.item.salvage_returns=[{item:'my_mod:thing',count:1}]}],
  ['it spoils into an unknown item', (b) => {b.item.fresh_hours=3;b.item.spoils_to='core:nope'}],
  ['it spoils', (b) => {b.item.fresh_hours=3;b.item.spoils_to='core:stick'}],
  ['an own text that is not there', (b) => {b.item.description='my_mod:zz'}],
  ['a text of the game that does not exist', (b) => {b.item.description='core:zz'}],
  ['an unknown item category', (b) => {b.item.category='zz'}],
  ['a recipe', (b) => {b.recipes=[recipe]}],
  ['a recipe of nothing', (b) => {b.recipes=[{...recipe,inputs:[]}]}],
  ['an ingredient twice', (b) => {b.recipes=[{...recipe,inputs:[{item:'core:stick',count:1},{item:'core:stick',count:1}]}]}],
  ['a stand-in without a station', (b) => {b.recipes=[{...recipe,stand_in:'axe'}]}],
  ['no tool that stands in', (b) => {b.recipes=[{...recipe,station:'workbench',stand_in:'zzz'}]}],
  ['an unknown field in an ingredient', (b) => {b.recipes=[{...recipe,inputs:[{item:'core:stick',count:1,x:1}]}]}],
  ['a piece', (b) => {b.pieces=[piece]}],
  ['an unknown building category', (b) => {b.pieces=[{...piece,category:'core:zz'}]}],
  ['a piece too wide', (b) => {b.pieces=[{...piece,size_x_mm:9000}]}],
  ['a station without a radius', (b) => {b.pieces=[{...piece,station:'fire'}]}],
  ['a chest without slots', (b) => {b.pieces=[{...piece,shape:'chest'}]}],
  ['slots in a wall', (b) => {b.pieces=[{...piece,storage_slots:3}]}],
  ['a piece for free', (b) => {b.pieces=[{...piece,cost:[]}]}],
  ['food', (b) => {b.extra={'core:food':[{id:'my_mod:f',item:'my_mod:thing',satiety:3}]}}],
  ['food of an unknown item', (b) => {b.extra={'core:food':[{id:'my_mod:f',item:'my_mod:no',satiety:3}]}}],
  ['two producers without inputs in one piece', (b) => {b.extra={'core:producer':[{id:'my_mod:f',name:'my_mod:item.thing.name',piece:'core:garden_plot',inputs:[],outputs:[{item:'core:stick',count:1}],minutes:100}]}}],
  ['no English text', (b) => {b.en={}}],
  ['no Spanish text', (b) => {b.es={}}],
  ['an empty text', (b) => {b.es={'my_mod:item.thing.name':''}}],
  ['a text of the game', (b) => {b.en['core:x']='a'}],
  ['a script', (b) => {b.lua={...lua}}],
  ['an unknown API', (b) => {b.lua={...lua,api:'2.0.0'}}],
  ['a permission of the client on the server', (b) => {b.lua={...lua,permissions:['map']}}],
  ['models in a shared script', (b) => {b.lua={...lua,scope:'shared',permissions:['models']}}],
  ['foraging without commands', (b) => {b.lua={...lua,api:'1.0.0-rc.8',permissions:['foraging']}}],
  ['foraging on the client', (b) => {b.lua={...lua,api:'1.0.0-rc.8',scope:'shared',permissions:['foraging','commands']}}],
  ['foraging before candidate eight', (b) => {b.lua={...lua,api:'1.0.0-rc.7',permissions:['foraging','commands']}}],
  ['foraging with commands', (b) => {b.lua={...lua,api:'1.0.0-rc.8',permissions:['foraging','commands']}}],
  ['construction without commands', (b) => {b.lua={...lua,permissions:['construction']}}],
  ['construction with commands', (b) => {b.lua={...lua,permissions:['construction','commands']}}],
  ['a command', (b) => {b.lua={...lua,permissions:['commands'],commands:{go:{role:'player',type:'none',help:'x'}}}}],
  ['a command without its permission', (b) => {b.lua={...lua,commands:{go:{role:'player',type:'none',help:'x'}}}}],
  ['a default under its minimum', (b) => {b.lua={...lua,settings:{a:1,b:{default:3,min:4}}}}],
  ['a description without English', (b) => {b.lua={...lua,settings:{a:true,b:{default:3,min:1,requires:'a',description:{es:'x'}}}}}],
  ['a setting that needs another', (b) => {b.lua={...lua,settings:{a:true,b:{default:3,min:1,requires:'a',description:'x'}}}}],
  ['a short colour', (b) => {b.lua={...lua,settings:{b:{default:'k',kind:'key'},c:{default:'#fff',kind:'color'}}}}],
  ['a setting with decimals', (b) => {b.lua={...lua,settings:{b:{default:1.5,min:1}}}}],
  ['decimals without default', (b) => {b.lua={...lua,settings:{b:1.5}}}],
  ['pairs', (b) => {b.lua={...lua};b.code='for k in pairs({}) do end'}],
  ['an unknown function', (b) => {b.lua={...lua};b.code='utmark.players.fly()'}],
  ['a client script in a pack of simulation', (b) => {b.lua={...lua,scope:'client'}}],
  ['a variant', (b) => {b.extra={'core:food':[{id:'my_mod:f',derive:'core:food.raw_meat',satiety:3}]}}],
  ['a variant of itself', (b) => {b.extra={'core:food':[{id:'my_mod:f',derive:'my_mod:f',satiety:3}]}}],
  ['a variant of nothing', (b) => {b.extra={'core:food':[{id:'my_mod:f',derive:'core:food.nope',satiety:3}]}}],
  ['a variant with an unknown field', (b) => {b.extra={'core:food':[{id:'my_mod:f',derive:'core:food.raw_meat',zz:3}]}}],
  ['a variant without a required field', (b) => {b.extra={'core:food':[{id:'my_mod:f',derive:'core:food.raw_meat',satiety:null}]}}],
  ['a patch', (b) => {b.extra={patches:[{target_kind:'core:food',target_id:'core:food.raw_meat',operations:[{op:'add',field:'satiety',value:500}]}]}}],
  ['a patch that multiplies by a fraction', (b) => {b.extra={patches:[{target_kind:'core:food',target_id:'core:food.raw_meat',operations:[{op:'multiply',field:'satiety',value:1.5}]}]}}],
  ['a patch of a fixed field', (b) => {b.extra={patches:[{target_kind:'core:food',target_id:'core:food.raw_meat',operations:[{op:'set',field:'item',value:'core:stick'}]}]}}],
  ['a patch of an unknown field', (b) => {b.extra={patches:[{target_kind:'core:food',target_id:'core:food.raw_meat',operations:[{op:'set',field:'zz',value:1}]}]}}],
  ['a patch with an unknown operation', (b) => {b.extra={patches:[{target_kind:'core:food',target_id:'core:food.raw_meat',operations:[{op:'divide',field:'satiety',value:2}]}]}}],
  ['a patch that adds a fraction to a whole field', (b) => {b.extra={patches:[{target_kind:'core:food',target_id:'core:food.raw_meat',operations:[{op:'add',field:'satiety',value:0.5}]}]}}],
  ['a patch without operations', (b) => {b.extra={patches:[{target_kind:'core:food',target_id:'core:food.raw_meat',operations:[]}]}}],
  ['a patch of nothing in the game', (b) => {b.extra={patches:[{target_kind:'core:food',target_id:'core:food.nope',operations:[{op:'set',field:'satiety',value:1}]}]}}],
  ['a patch of an unknown kind', (b) => {b.extra={patches:[{target_kind:'core:zz',target_id:'core:food.raw_meat',operations:[{op:'set',field:'satiety',value:1}]}]}}],
  ['a patch with a tag', (b) => {b.extra={patches:[{target_kind:'core:item',target_id:'core:stone_axe',operations:[{op:'add_tag',value:'sturdy'}]}]}}],
  ['a patch that clamps with nothing', (b) => {b.extra={patches:[{target_kind:'core:food',target_id:'core:food.raw_meat',operations:[{op:'clamp',field:'satiety',value:{}}]}]}}],
  ['a patch that adds to a text', (b) => {b.extra={patches:[{target_kind:'core:item',target_id:'core:stone_axe',operations:[{op:'add',field:'name',value:1}]}]}}],
  ['a patch with a stray key', (b) => {b.extra={patches:[{target_kind:'core:food',target_id:'core:food.raw_meat',operations:[{op:'set',field:'satiety',value:1}],why:'x'}]}}],
  ['listening to another mod', (b) => {b.lua={...lua,permissions:['messaging'],listen:{'a:b':'text'}}}],
];

test('the browser and utmark-mod refuse the same', { skip: !tool }, () => {
  const known = rules('en');
  const at = mkdtempSync(join(tmpdir(), 'utmark-agree-'));
  try {
    CASES.forEach(([name, change], i) => {
      const b = base();
      change(b);
      const json = (x: unknown): string => JSON.stringify(x, null, 1);
      const data = { 'core:item': [b.item], ...(b.recipes.length ? { 'core:recipe': b.recipes } : {}), ...(b.pieces.length ? { 'core:piece': b.pieces } : {}), ...b.extra };
      const files: Files = new Map([['pack.json', json(b.pack)], ['mod.json', json(b.mod)], ['data/things.json', json(data)], ['i18n/en.json', json(b.en)], ['i18n/es.json', json(b.es)]]);
      if (b.code === 'a stray file') files.set('notes.html', 'x');
      if (b.lua) files.set('lua.json', json(b.lua)).set('scripts/main.lua', b.code);
      const dir = join(at, String(i), 'my_mod');
      for (const [path, text] of files) {
        mkdirSync(dirname(join(dir, path)), { recursive: true });
        writeFileSync(join(dir, path), text);
      }
      const real = spawnSync(tool as string, ['validate', dir], { encoding: 'utf8' });
      const here = check(files, known, 'en').problems.filter((p) => p.level === 'no');
      if (BEYOND.includes(name)) assert.notEqual(real.status, 0, `${name}: the tool accepts it now`);
      else assert.equal(here.length === 0, real.status === 0, `${name}\n${here.map((p) => p.text).join('\n')}\n${real.stderr}${real.stdout}`);
    });
  } finally {
    rmSync(at, { recursive: true });
  }
});
